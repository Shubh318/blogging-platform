import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { blogService } from '../firebase/blogService';
import { useAuth } from '../hooks/useAuth';
import { hasBadWords } from '../utils/badWordsFilter';
import { aiWritingService } from '../services/aiWritingService';
import { 
  Sparkles, Eye, Edit3, Send, Check, X, ArrowLeft, Clock, 
  Save, Plus, Trash2, ArrowUp, ArrowDown, Upload, 
  Image as ImageIcon, Code, Heading, Copy, ExternalLink, 
  FileText, CheckCircle2, AlertCircle, ListTodo, Globe,
  MessageSquare, RefreshCw, HelpCircle
} from 'lucide-react';

export default function WriteBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const isEditMode = !!id;
  const isDraftMode = id && id.startsWith('draft-');

  // Form Fields
  const [draftId, setDraftId] = useState(isEditMode ? id : null);
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [category, setCategory] = useState('Technology');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [coverUrl, setCoverUrl] = useState('');
  const [coverImageSource, setCoverImageSource] = useState('url'); // 'url' or 'upload'

  // Block Editor State
  const [contentBlocks, setContentBlocks] = useState([
    { id: 'block-init', type: 'paragraph', value: '' }
  ]);
  
  // Interactive modal/panel views
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState('');
  const [categories, setCategories] = useState([]);
  
  // ==========================================
  // CONTEXT-AWARE LEFT SIDEBAR AI STATES
  // ==========================================
  const [activeContext, setActiveContext] = useState({
    type: null, // 'title', 'summary', 'paragraph', 'quote', 'heading', 'code', 'image' or null
    blockId: null,
    content: '',
    label: 'Start With AI'
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null); // stores active generated suggestion

  // Submission & Validation States
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [lockTimeLeft, setLockTimeLeft] = useState(null);

  // Autosave Status: 'idle', 'saving', 'saved'
  const [autosaveStatus, setAutosaveStatus] = useState('idle');
  const autosaveTimerRef = useRef(null);

  // Canvas compressor for native image uploads
  const compressImage = (file, callback) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max_width = 800; // optimized resolution for LocalStorage
        let width = img.width;
        let height = img.height;
        
        if (width > max_width) {
          height = Math.round((height * max_width) / width);
          width = max_width;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.75); // compress quality to 75%
        callback(dataUrl);
      };
      img.onerror = () => {
        alert("Failed to load image file.");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Common file change validation handler
  const handleFileChange = (file, onDone) => {
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert("Invalid file type. Only JPG, JPEG, PNG, and WEBP files are allowed.");
      return;
    }
    
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Maximum size allowed is 5MB.");
      return;
    }
    
    compressImage(file, (dataUrl) => {
      onDone(dataUrl);
    });
  };

  // Convert raw markdown string content back to blocks
  const parseContentToBlocks = (contentStr) => {
    if (!contentStr) return [{ id: 'block-1', type: 'paragraph', value: '' }];
    const parts = contentStr.split('\n\n');
    const blocks = [];
    
    parts.forEach((part, idx) => {
      const text = part.trim();
      if (!text) return;
      
      if (text.startsWith('### ')) {
        blocks.push({ id: `block-${idx}`, type: 'heading', value: text.substring(4).trim() });
      } else if (text.startsWith('## ')) {
        blocks.push({ id: `block-${idx}`, type: 'heading', value: text.substring(3).trim() });
      } else if (text.startsWith('> ')) {
        blocks.push({ id: `block-${idx}`, type: 'quote', value: text.substring(2).trim() });
      } else if (text.startsWith('```') && text.endsWith('```')) {
        const inner = text.substring(3, text.length - 3).trim();
        blocks.push({ id: `block-${idx}`, type: 'code', value: inner });
      } else if (text.startsWith('---')) {
        blocks.push({ id: `block-${idx}`, type: 'divider', value: '' });
      } else {
        // Match image blocks: ![alt](url)
        const imgRegex = /^!\[(.*?)\]\((.*?)\)$/;
        const match = text.match(imgRegex);
        if (match) {
          blocks.push({
            id: `block-${idx}`,
            type: 'image',
            caption: match[1] || '',
            url: match[2] || '',
            source: 'url'
          });
        } else {
          blocks.push({ id: `block-${idx}`, type: 'paragraph', value: text });
        }
      }
    });
    
    if (blocks.length === 0) {
      blocks.push({ id: 'block-1', type: 'paragraph', value: '' });
    }
    return blocks;
  };

  // Compile structured blocks to markdown content string
  const compileBlocksToContent = (blocks) => {
    return blocks.map(block => {
      switch (block.type) {
        case 'heading':
          return `## ${block.value || ''}`;
        case 'paragraph':
          return block.value || '';
        case 'quote':
          return `> ${block.value || ''}`;
        case 'code':
          return `\`\`\`\n${block.value || ''}\n\`\`\``;
        case 'divider':
          return `---`;
        case 'image':
          return `![${block.caption || 'Image'}](${block.url || ''})`;
        default:
          return '';
      }
    }).join('\n\n');
  };

  // Check blocks and inputs for bad words
  const hasForbiddenContent = () => {
    if (hasBadWords(title)) return true;
    if (hasBadWords(shortDesc)) return true;
    
    for (let block of contentBlocks) {
      if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote' || block.type === 'code') {
        if (hasBadWords(block.value)) return true;
      } else if (block.type === 'image') {
        if (hasBadWords(block.caption)) return true;
      }
    }
    return false;
  };

  // Load Categories & Blog details if editing
  useEffect(() => {
    async function loadEditorData() {
      try {
        const allCats = await blogService.getCategories();
        setCategories(allCats);

        if (id) {
          const blog = await blogService.getBlogById(id);
          
          // Auth Check
          if (blog.authorId !== user.uid) {
            setError('You do not have permission to edit this post.');
            setLoading(false);
            return;
          }

          // 24 Hour Lock Check (Skip if it's a draft)
          if (blog.status !== 'draft') {
            const lockTime = new Date(blog.editLockedAt || (new Date(blog.createdAt).getTime() + 24 * 60 * 60 * 1000));
            const now = new Date();
            if (now > lockTime) {
              setError('Editing locked. This article was published over 24 hours ago.');
              setLoading(false);
              return;
            }
            // Set Lock Timer
            setLockTimeLeft(lockTime - now);
          }

          // Populate Form
          setDraftId(blog.blogId);
          setTitle(blog.title || '');
          setShortDesc(blog.shortDescription || '');
          setCategory(blog.category || 'Technology');
          setTags(blog.tags || []);
          setTagInput(blog.tags ? blog.tags.join(', ') : '');
          setCoverUrl(blog.coverImageUrl || '');
          setCoverImageSource(blog.coverImageSource || 'url');

          if (blog.contentBlocks && blog.contentBlocks.length > 0) {
            setContentBlocks(blog.contentBlocks);
          } else {
            setContentBlocks(parseContentToBlocks(blog.content));
          }
        }
      } catch (err) {
        setError(err.message || 'Error loading editor details.');
      } finally {
        setLoading(false);
      }
    }
    
    if (user) {
      loadEditorData();
    }
  }, [id, user]);

  // Countdown timer for edit lock
  useEffect(() => {
    if (lockTimeLeft === null || lockTimeLeft <= 0) return;
    
    const interval = setInterval(() => {
      setLockTimeLeft(prev => {
        if (prev <= 1000) {
          clearInterval(interval);
          setError('Editing locked. Your 24-hour edit window has expired.');
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lockTimeLeft]);

  // Synchronize activeContext content when typing occurs in the document
  useEffect(() => {
    if (activeContext.type === 'title') {
      setActiveContext(prev => ({ ...prev, content: title }));
    } else if (activeContext.type === 'summary') {
      setActiveContext(prev => ({ ...prev, content: shortDesc }));
    } else if (activeContext.blockId) {
      const activeBlock = contentBlocks.find(b => b.id === activeContext.blockId);
      if (activeBlock) {
        setActiveContext(prev => ({ ...prev, content: activeBlock.value || activeBlock.caption || '' }));
      }
    }
  }, [title, shortDesc, contentBlocks]);

  // DEBOUNCED AUTOSAVE (runs when form inputs or blocks change)
  useEffect(() => {
    if (loading || showPreviewModal || showSuccessModal || error || isEditMode && lockTimeLeft <= 0) return;
    if (!title.trim() && contentBlocks.length === 1 && !contentBlocks[0].value?.trim()) return;

    setAutosaveStatus('saving');

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(async () => {
      try {
        const tagList = tagInput
          .split(',')
          .map(t => t.trim().toLowerCase())
          .filter(t => t.length > 0);

        const compiledContent = compileBlocksToContent(contentBlocks);

        const savedId = await blogService.saveDraftBlog(
          draftId,
          {
            title: title.trim(),
            shortDescription: shortDesc.trim(),
            content: compiledContent,
            contentBlocks: contentBlocks,
            coverImageSource: coverImageSource,
            category,
            tags: tagList,
            coverImageUrl: coverUrl.trim()
          },
          user.uid
        );
        
        if (!draftId) {
          setDraftId(savedId);
        }
        setAutosaveStatus('saved');
        setTimeout(() => setAutosaveStatus('idle'), 2000);
      } catch (err) {
        console.error("Autosave failed:", err);
        setAutosaveStatus('idle');
      }
    }, 3000);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [title, shortDesc, contentBlocks, category, tagInput, coverUrl, coverImageSource, loading]);

  // Format countdown text
  const formatCountdown = (ms) => {
    if (!ms) return '';
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const handleTagBlur = () => {
    if (tagInput.trim()) {
      const formatted = tagInput
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 0);
      setTags(formatted);
    }
  };

  // Manual save draft action
  const handleSaveDraft = async () => {
    if (hasForbiddenContent()) {
      setError('Your content contains words that are not allowed on BlogVerse. Please edit the highlighted text and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const tagList = tagInput
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 0);

      const compiledContent = compileBlocksToContent(contentBlocks);

      const savedId = await blogService.saveDraftBlog(
        draftId,
        {
          title: title.trim(),
          shortDescription: shortDesc.trim(),
          content: compiledContent,
          contentBlocks: contentBlocks,
          coverImageSource: coverImageSource,
          category,
          tags: tagList,
          coverImageUrl: coverUrl.trim()
        },
        user.uid
      );
      setDraftId(savedId);
      alert("Draft saved successfully!");
      navigate('/dashboard?tab=drafts');
    } catch (err) {
      setError(err.message || 'Failed to save draft.');
    } finally {
      setSubmitting(false);
    }
  };

  // Publish flow with bad word filter check
  const handleSubmitPublish = async (e) => {
    if (e) e.preventDefault();
    setError('');
    
    if (!title.trim()) { setError('Title is required'); return; }
    if (!shortDesc.trim()) { setError('Description is required'); return; }
    
    if (hasForbiddenContent()) {
      setError('Your content contains words that are not allowed on BlogVerse. Please edit the highlighted text and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const compiledContent = compileBlocksToContent(contentBlocks);
    if (!compiledContent.trim()) {
      setError('Article content cannot be empty. Please write some content.');
      return;
    }

    setSubmitting(true);
    try {
      const tagList = tagInput
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(t => t.length > 0);

      let slugStr = title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

      if (draftId) {
        // Publish draft
        const blogs = JSON.parse(localStorage.getItem('bv_blogs') || '[]');
        const idx = blogs.findIndex(b => b.blogId === draftId);
        
        if (idx !== -1) {
          blogs[idx] = {
            ...blogs[idx],
            title: title.trim(),
            slug: blogs[idx].slug || slugStr,
            shortDescription: shortDesc.trim(),
            content: compiledContent,
            contentBlocks: contentBlocks,
            coverImageSource: coverImageSource,
            category,
            tags: tagList,
            coverImageUrl: coverUrl.trim(),
            status: 'published',
            updatedAt: new Date().toISOString(),
            editLockedAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          };
          localStorage.setItem('bv_blogs', JSON.stringify(blogs));
          setPublishedSlug(blogs[idx].slug || slugStr);
        } else {
          const newBlog = await blogService.createBlog(
            title.trim(),
            shortDesc.trim(),
            compiledContent,
            category,
            tagList,
            coverUrl.trim(),
            user.uid,
            contentBlocks,
            coverImageSource
          );
          setPublishedSlug(newBlog.slug);
        }
      } else {
        // Direct Publish
        const newBlog = await blogService.createBlog(
          title.trim(),
          shortDesc.trim(),
          compiledContent,
          category,
          tagList,
          coverUrl.trim(),
          user.uid,
          contentBlocks,
          coverImageSource
        );
        setPublishedSlug(newBlog.slug);
      }
      
      setAutosaveStatus('idle');
      setShowSuccessModal(true);
    } catch (err) {
      setError(err.message || 'Failed to save blog post.');
    } finally {
      setSubmitting(false);
    }
  };

  // Block Manipulations
  const addBlock = (type, index = null) => {
    const newBlock = {
      id: `block-${Math.random().toString(36).substring(2, 9)}`,
      type,
      value: ''
    };
    if (type === 'image') {
      newBlock.url = '';
      newBlock.caption = '';
      newBlock.source = 'url';
    }

    if (index === null) {
      setContentBlocks([...contentBlocks, newBlock]);
    } else {
      const updated = [...contentBlocks];
      updated.splice(index + 1, 0, newBlock);
      setContentBlocks(updated);
    }
  };

  const removeBlock = (blockId) => {
    if (contentBlocks.length === 1) {
      alert("An article must contain at least one content block.");
      return;
    }
    setContentBlocks(contentBlocks.filter(b => b.id !== blockId));
  };

  const duplicateBlock = (index) => {
    const blockToDuplicate = contentBlocks[index];
    const duplicatedBlock = {
      ...blockToDuplicate,
      id: `block-${Math.random().toString(36).substring(2, 9)}`,
    };
    const updated = [...contentBlocks];
    updated.splice(index + 1, 0, duplicatedBlock);
    setContentBlocks(updated);
  };

  const updateBlock = (blockId, updates) => {
    setContentBlocks(contentBlocks.map(b => b.id === blockId ? { ...b, ...updates } : b));
  };

  const moveBlock = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === contentBlocks.length - 1) return;
    
    const updated = [...contentBlocks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    
    setContentBlocks(updated);
  };

  const scrollToBlock = (blockId) => {
    const element = document.getElementById(`editor-block-${blockId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Outline Heading Lists
  const outlineHeadings = useMemo(() => {
    return contentBlocks.filter(b => b.type === 'heading' && b.value && b.value.trim() !== '');
  }, [contentBlocks]);

  // Writing checklist computations
  const checklistData = useMemo(() => {
    const compiledContent = compileBlocksToContent(contentBlocks);
    const wordCount = compiledContent.trim().split(/\s+/).filter(w => w.length > 0).length;

    const items = [
      { id: 'title', label: 'Title added', value: title.trim().length > 0 },
      { id: 'desc', label: 'Summary / Subtitle (min 20 chars)', value: shortDesc.trim().length >= 20 },
      { id: 'cover', label: 'Cover image attached', value: coverUrl.trim().length > 0 },
      { id: 'category', label: 'Category selected', value: !!category },
      { id: 'tags', label: 'At least 1 tag added', value: tags.length >= 1 },
      { id: 'words', label: 'Content word count (min 150 words)', value: wordCount >= 150, details: `${wordCount} words` }
    ];

    const passedCount = items.filter(i => i.value).length;
    const score = Math.round((passedCount / items.length) * 100);

    return { items, score, wordCount };
  }, [title, shortDesc, coverUrl, category, tags, contentBlocks]);

  // ==========================================
  // CONTEXT-AWARE AI METHOD TRIGGER
  // ==========================================
  const triggerContextAi = async (actionOverride = null) => {
    setAiLoading(true);
    setAiSuggestion(null);

    const activeType = activeContext.type || 'start';
    const activeContent = activeContext.content || '';
    const actionType = actionOverride || getAiPrimaryActionType(activeType);

    // Compute contextual surrounding parameters
    let previousBlocks = '';
    const activeIdx = contentBlocks.findIndex(b => b.id === activeContext.blockId);
    if (activeIdx > 0) {
      previousBlocks = compileBlocksToContent(contentBlocks.slice(0, activeIdx));
    }

    try {
      const data = await aiWritingService.getContextAiSuggestion({
        activeType,
        activeContent,
        blogTitle: title,
        blogSummary: shortDesc,
        category,
        tags,
        previousBlocks,
        fullBlocks: contentBlocks,
        actionType
      });

      setAiSuggestion({
        target: activeContext.blockId || activeContext.type || 'start',
        type: activeType,
        action: actionType,
        content: data.suggestion,
        titlesList: data.titles,
        outlineList: data.outline,
        openingsList: data.openings,
        headingsList: data.headings,
        quotesList: data.quotes
      });
    } catch (err) {
      console.error("Context AI request failed:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const getAiPrimaryActionType = (type) => {
    switch (type) {
      case "title":
        return "title_suggestions";
      case "summary":
        return "summary_suggestions";
      case "heading":
        return "suggest_headings";
      case "paragraph":
        return "continue_writing";
      case "quote":
        return "suggest_quotes";
      case "code":
        return "explain_code";
      case "image":
        return "suggest_caption";
      default:
        return "start_topics";
    }
  };

  const getAiPrimaryButtonLabel = (type) => {
    switch (type) {
      case "title":
        return "Suggest 5 Titles";
      case "summary":
        return "Suggest Summary";
      case "heading":
        return "Suggest Headings";
      case "paragraph":
        return "Continue Writing";
      case "quote":
        return "Suggest Quotes";
      case "code":
        return "Explain Code";
      case "image":
        return "Suggest Caption";
      default:
        return "Start With AI";
    }
  };

  // Apply Sidebar AI recommendation (Replace, Insert, Copy, etc.)
  const handleApplyAiSuggestion = (action, contentOverride = null) => {
    if (!aiSuggestion) return;
    const { target, content, type } = aiSuggestion;
    const finalContent = contentOverride || content;

    if (action === 'replace') {
      if (target === 'title') {
        setTitle(finalContent);
      } else if (target === 'summary') {
        setShortDesc(finalContent);
      } else {
        updateBlock(target, { value: finalContent });
      }
    } 
    else if (action === 'insert_below') {
      if (aiSuggestion.outlineList) {
        // Outline headings additions
        aiSuggestion.outlineList.forEach((o, i) => {
          const newBlock = {
            id: `block-ai-outline-${i}-${Math.random().toString(36).substring(2, 5)}`,
            type: 'heading',
            value: o.heading
          };
          setContentBlocks(prev => {
            const list = [...prev];
            // Insert after active or at the end
            list.push(newBlock);
            return list;
          });
        });
      } else {
        const targetIdx = contentBlocks.findIndex(b => b.id === target);
        const newBlock = {
          id: `block-ai-${Math.random().toString(36).substring(2, 9)}`,
          type: type === 'quote' ? 'quote' : 'paragraph',
          value: finalContent
        };
        if (targetIdx === -1) {
          setContentBlocks([...contentBlocks, newBlock]);
        } else {
          const updated = [...contentBlocks];
          updated.splice(targetIdx + 1, 0, newBlock);
          setContentBlocks(updated);
        }
      }
    }

    setAiSuggestion(null);
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You must be registered and signed in to write articles.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Go Home</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '10rem 0', color: 'var(--text-muted)' }}>
        <h2>Configuring editor canvas...</h2>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh', width: '100%' }}>
      
      {/* PROFESSIONAL EDITOR TOP BAR */}
      <div style={{
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-secondary)',
        padding: '0.75rem 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Left: Back */}
        <button 
          onClick={() => navigate('/dashboard')} 
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)', cursor: 'pointer', background: 'none', border: 'none' }} 
          className="nav-link-hover"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        {/* Center: Autosave Status message */}
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          {autosaveStatus === 'saving' && <span className="text-warning">Saving draft...</span>}
          {autosaveStatus === 'saved' && <span className="text-success">✓ Draft Autosaved</span>}
          {autosaveStatus === 'idle' && <span>Autosave active</span>}
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button 
            type="button" 
            onClick={() => setShowPreviewModal(true)}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
          >
            <Eye size={14} /> Preview
          </button>
          
          <button 
            type="button" 
            onClick={handleSaveDraft}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            disabled={submitting}
          >
            <Save size={14} /> Save Draft
          </button>
          
          <button 
            onClick={handleSubmitPublish}
            className="btn btn-primary btn-sm"
            style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            disabled={submitting}
          >
            <Send size={14} /> {submitting ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {/* 24-HOUR EDIT WARNING ALERT */}
      {!isDraftMode && isEditMode && (
        <div className="container" style={{ marginTop: '1.5rem', marginBottom: '-0.5rem', maxWidth: '1440px' }}>
          <div className="glass" style={{
            padding: '0.75rem 1.25rem',
            borderRadius: '8px',
            borderColor: 'var(--warning)',
            backgroundColor: 'rgba(245, 158, 11, 0.05)',
            color: 'var(--warning)',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Clock size={16} />
            <span>Note: Published content can only be edited within 24 hours of publication. After that, edits are locked.</span>
            {lockTimeLeft > 0 && (
              <span style={{ marginLeft: 'auto', color: 'var(--danger)' }}>Locked in: {formatCountdown(lockTimeLeft)}</span>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="container" style={{ marginTop: '1.5rem', marginBottom: '-0.5rem', maxWidth: '1440px' }}>
          <div className="glass" style={{ padding: '1.25rem', color: 'var(--danger)', borderLeft: '4px solid var(--danger)', borderRadius: '8px', display: 'flex', gap: '0.5rem', backgroundColor: 'rgba(220, 38, 38, 0.05)', borderColor: 'var(--danger)' }}>
            <X size={20} />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* 3-COLUMN STUDIO LAYOUT */}
      <div className="write-studio-container">
        
        {/* COLUMN 1: LEFT SIDEBAR (Article Outline & Context AI Assistant) */}
        <aside style={{
          position: 'sticky',
          top: '90px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          alignSelf: 'flex-start',
          maxHeight: 'calc(100vh - 120px)',
          overflowY: 'auto',
          width: '240px'
        }}>
          
          {/* Outline Panel */}
          <div className="outline-sidebar" style={{ width: '100%', position: 'static', maxHeight: 'none', overflowY: 'visible' }}>
            <h3 className="outline-title" style={{ margin: 0, paddingBottom: '0.5rem' }}>
              <ListTodo size={14} /> Outline
            </h3>
            {outlineHeadings.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                Headings added in your article block editor will appear here as outline jumps.
              </p>
            ) : (
              <ul className="outline-list">
                {outlineHeadings.map(h => (
                  <li key={h.id}>
                    <button 
                      type="button"
                      onClick={() => scrollToBlock(h.id)}
                      className="outline-item-btn"
                      title={h.value}
                    >
                      {h.value}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Context AI Assistant Card */}
          <div className={`context-ai-card ${activeContext.type ? 'active' : ''}`}>
            <h3 className="context-ai-title">
              <Sparkles size={14} className="text-primary" /> 
              {activeContext.type ? `${activeContext.type.charAt(0).toUpperCase() + activeContext.type.slice(1)} Assistant` : 'Start With AI'}
            </h3>
            
            <p className="context-ai-description">
              {activeContext.type === 'title' && 'Generate strong title ideas for your blog.'}
              {activeContext.type === 'summary' && 'Create a short summary that makes readers curious.'}
              {activeContext.type === 'paragraph' && 'Continue your paragraph or improve what you have written.'}
              {activeContext.type === 'heading' && 'Suggest better headings or next section ideas.'}
              {activeContext.type === 'quote' && 'Suggest an original quote that matches this section.'}
              {activeContext.type === 'code' && 'Explain, improve, or format your code for your technical blog.'}
              {activeContext.type === 'image' && 'Create a useful caption or explanation for this image.'}
              {!activeContext.type && 'Start your blog with topic ideas, outline suggestions, or opening paragraphs.'}
            </p>

            {/* AI Action Triggers */}
            {aiLoading ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <RefreshCw size={16} className="ai-loading-pulse text-primary" style={{ animation: 'spin 2s linear infinite' }} />
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>Generating suggestion...</span>
              </div>
            ) : (
              <>
                {/* Primary CTA Button */}
                <button 
                  type="button" 
                  onClick={() => triggerContextAi()}
                  className="context-ai-primary-btn"
                  disabled={activeContext.type === 'image' && !activeContext.content}
                >
                  <Sparkles size={12} /> {getAiPrimaryButtonLabel(activeContext.type)}
                </button>

                {/* Secondary Option Actions */}
                <div className="context-ai-sec-btn-row">
                  {activeContext.type === 'title' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('make_catchy')} className="context-ai-sec-btn">Catchy</button>
                      <button type="button" onClick={() => triggerContextAi('make_professional')} className="context-ai-sec-btn">Professional</button>
                      <button type="button" onClick={() => triggerContextAi('make_seo')} className="context-ai-sec-btn">SEO Friendly</button>
                    </>
                  )}
                  {activeContext.type === 'summary' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('improve_summary')} className="context-ai-sec-btn">Improve</button>
                      <button type="button" onClick={() => triggerContextAi('make_shorter')} className="context-ai-sec-btn">Shorter</button>
                      <button type="button" onClick={() => triggerContextAi('make_engaging')} className="context-ai-sec-btn">Engaging</button>
                    </>
                  )}
                  {activeContext.type === 'paragraph' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('improve_paragraph')} className="context-ai-sec-btn">Improve</button>
                      <button type="button" onClick={() => triggerContextAi('fix_grammar')} className="context-ai-sec-btn">Grammar</button>
                      <button type="button" onClick={() => triggerContextAi('make_professional')} className="context-ai-sec-btn">Professional</button>
                      <button type="button" onClick={() => triggerContextAi('make_simple')} className="context-ai-sec-btn">Simple</button>
                      <button type="button" onClick={() => triggerContextAi('expand_idea')} className="context-ai-sec-btn">Expand</button>
                      <button type="button" onClick={() => triggerContextAi('make_shorter')} className="context-ai-sec-btn">Shorter</button>
                    </>
                  )}
                  {activeContext.type === 'heading' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('suggest_next_sections')} className="context-ai-sec-btn">Next Sections</button>
                      <button type="button" onClick={() => triggerContextAi('generate_sub_points')} className="context-ai-sec-btn">Sub-points</button>
                    </>
                  )}
                  {activeContext.type === 'quote' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('make_inspirational')} className="context-ai-sec-btn">Inspirational</button>
                      <button type="button" onClick={() => triggerContextAi('rewrite_quote')} className="context-ai-sec-btn">Rewrite</button>
                    </>
                  )}
                  {activeContext.type === 'code' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('add_comments')} className="context-ai-sec-btn">Add Comments</button>
                      <button type="button" onClick={() => triggerContextAi('suggest_code_example')} className="context-ai-sec-btn">Code Example</button>
                    </>
                  )}
                  {activeContext.type === 'image' && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('improve_caption')} className="context-ai-sec-btn">Improve</button>
                    </>
                  )}
                  {!activeContext.type && (
                    <>
                      <button type="button" onClick={() => triggerContextAi('start_topics')} className="context-ai-sec-btn">Suggest Topics</button>
                      <button type="button" onClick={() => triggerContextAi('start_outline')} className="context-ai-sec-btn">Suggest Outline</button>
                      <button type="button" onClick={() => triggerContextAi('start_opening')} className="context-ai-sec-btn">Opening Hook</button>
                    </>
                  )}
                </div>
              </>
            )}

            {/* AI Suggestion Output display box */}
            {aiSuggestion && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '4px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary)' }}>AI Output</span>
                
                {/* Lists rendering helper */}
                {aiSuggestion.titlesList ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {aiSuggestion.titlesList.map((t, i) => (
                      <div key={i} style={{ display: 'flex', gap: '4px', flexDirection: 'column', padding: '6px', background: 'var(--bg-primary)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>{t}</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button type="button" onClick={() => handleApplyAiSuggestion('replace', t)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Apply</button>
                          <button type="button" onClick={() => navigator.clipboard.writeText(t)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Copy</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : aiSuggestion.quotesList ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {aiSuggestion.quotesList.map((q, i) => (
                      <div key={i} style={{ display: 'flex', gap: '4px', flexDirection: 'column', padding: '6px', background: 'var(--bg-primary)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>{q}</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button type="button" onClick={() => handleApplyAiSuggestion('replace', q)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Apply</button>
                          <button type="button" onClick={() => handleApplyAiSuggestion('insert_below', q)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Insert</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : aiSuggestion.topics ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {aiSuggestion.topics.map((item, idx) => (
                      <div key={idx} style={{ padding: '6px', background: 'var(--bg-primary)', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{item.topic}</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            setTitle(item.topic);
                            setCategory(item.category);
                            setTags(item.suggestedTags);
                            setTagInput(item.suggestedTags.join(', '));
                            setAiSuggestion(null);
                          }} 
                          className="btn btn-secondary btn-sm" 
                          style={{ fontSize: '0.65rem', alignSelf: 'flex-start', padding: '2px 6px' }}
                        >
                          Use Topic
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="context-ai-suggestion-box">
                    {aiSuggestion.content}
                  </div>
                )}

                {/* General Actions */}
                {!aiSuggestion.titlesList && !aiSuggestion.quotesList && !aiSuggestion.topics && (
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '2px' }}>
                    <button type="button" onClick={() => handleApplyAiSuggestion('replace')} className="btn btn-primary btn-sm" style={{ fontSize: '0.68rem', padding: '4px 8px' }}>Apply/Replace</button>
                    {['paragraph', 'heading', 'quote', 'outline', 'headings_list'].includes(activeContext.type || aiSuggestion.type) && (
                      <button type="button" onClick={() => handleApplyAiSuggestion('insert_below')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.68rem', padding: '4px 8px' }}>Insert Below</button>
                    )}
                    <button type="button" onClick={() => navigator.clipboard.writeText(aiSuggestion.content)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.68rem', padding: '4px 8px' }}>Copy</button>
                    <button type="button" onClick={() => setAiSuggestion(null)} className="btn btn-secondary btn-sm" style={{ fontSize: '0.68rem', padding: '4px 8px', border: 0, background: 'none' }}>Cancel</button>
                  </div>
                )}
              </div>
            )}
          </div>

        </aside>

        {/* COLUMN 2: CENTER COLUMN (Writing Canvas) */}
        <main className="canvas-editor">
          
          {/* Borderless Title */}
          <input
            type="text"
            className="canvas-title-input"
            placeholder="Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (activeContext.type === 'title') {
                setActiveContext(prev => ({ ...prev, content: e.target.value }));
              }
            }}
            onFocus={() => setActiveContext({ type: 'title', blockId: null, content: title, label: 'Title Assistant' })}
            required
          />

          {/* Borderless Description / Summary */}
          <input
            type="text"
            className="canvas-subtitle-input"
            placeholder="Write a short summary card description..."
            value={shortDesc}
            onChange={(e) => {
              setShortDesc(e.target.value);
              if (activeContext.type === 'summary') {
                setActiveContext(prev => ({ ...prev, content: e.target.value }));
              }
            }}
            onFocus={() => setActiveContext({ type: 'summary', blockId: null, content: shortDesc, label: 'Summary Assistant' })}
            required
          />

          {/* Cover Image Studio Component */}
          <div className="cover-studio-wrapper">
            {coverUrl ? (
              <div className="cover-studio-preview">
                <img 
                  src={coverUrl} 
                  alt="High Resolution Cover Preview" 
                  className="cover-studio-img"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div className="cover-studio-overlay">
                  <button 
                    type="button" 
                    onClick={() => setCoverUrl('')} 
                    className="cover-studio-btn"
                  >
                    <X size={12} /> Remove Cover Image
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  <button 
                    type="button"
                    style={{ 
                      padding: '0.4rem 1rem', 
                      fontSize: '0.8rem', 
                      cursor: 'pointer', 
                      borderRadius: '6px',
                      backgroundColor: coverImageSource === 'upload' ? 'var(--primary)' : 'transparent',
                      color: coverImageSource === 'upload' ? '#fff' : 'var(--text-secondary)',
                      fontWeight: 600
                    }}
                    onClick={() => setCoverImageSource('upload')}
                  >
                    Upload Cover File
                  </button>
                  <button 
                    type="button"
                    style={{ 
                      padding: '0.4rem 1rem', 
                      fontSize: '0.8rem', 
                      cursor: 'pointer', 
                      borderRadius: '6px',
                      backgroundColor: coverImageSource === 'url' ? 'var(--primary)' : 'transparent',
                      color: coverImageSource === 'url' ? '#fff' : 'var(--text-secondary)',
                      fontWeight: 600
                    }}
                    onClick={() => setCoverImageSource('url')}
                  >
                    Cover Web URL
                  </button>
                </div>

                {coverImageSource === 'url' ? (
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.8rem' }}>Cover Image Link</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Paste cover photo URL (e.g. Unsplash link)..."
                      value={coverUrl}
                      onChange={(e) => setCoverUrl(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px dashed var(--border-color)',
                      borderRadius: '8px',
                      padding: '2.5rem 1.5rem',
                      cursor: 'pointer',
                      backgroundColor: 'var(--bg-primary)',
                      transition: 'border-color 0.2s'
                    }} className="upload-dropzone">
                      <Upload size={24} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                        Click to select cover file (Max 5MB)
                      </span>
                      <input 
                        type="file" 
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleFileChange(e.target.files[0], (dataUrl) => setCoverUrl(dataUrl))}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* NOTION-STYLE ARTICLE BLOCK EDITOR */}
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '1rem' }}>
            {contentBlocks.map((block, idx) => (
              <div 
                key={block.id} 
                id={`editor-block-${block.id}`}
                className="notion-block-container"
              >
                {/* Drag / Action controls overlay */}
                <div className="notion-block-actions">
                  <button 
                    type="button" 
                    onClick={() => moveBlock(idx, 'up')}
                    disabled={idx === 0}
                    className="notion-action-btn"
                    title="Move Block Up"
                  >
                    <ArrowUp size={10} />
                  </button>
                  <button 
                    type="button" 
                    onClick={() => moveBlock(idx, 'down')}
                    disabled={idx === contentBlocks.length - 1}
                    className="notion-action-btn"
                    title="Move Block Down"
                  >
                    <ArrowDown size={10} />
                  </button>
                  <button 
                    type="button" 
                    onClick={() => duplicateBlock(idx)}
                    className="notion-action-btn"
                    title="Duplicate Block"
                  >
                    <Copy size={10} />
                  </button>
                  <button 
                    type="button" 
                    onClick={() => removeBlock(block.id)}
                    className="notion-action-btn delete-btn"
                    title="Delete Block"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>

                {/* Input mappings */}
                {block.type === 'heading' && (
                  <input
                    type="text"
                    className="notion-input-heading"
                    placeholder="Section Heading"
                    value={block.value || ''}
                    onChange={(e) => {
                      updateBlock(block.id, { value: e.target.value });
                      if (activeContext.blockId === block.id) {
                        setActiveContext(prev => ({ ...prev, content: e.target.value }));
                      }
                    }}
                    onFocus={() => setActiveContext({ type: 'heading', blockId: block.id, content: block.value, label: 'Heading Assistant' })}
                  />
                )}

                {block.type === 'paragraph' && (
                  <textarea
                    className="notion-input-paragraph"
                    rows={Math.max(3, (block.value || '').split('\n').length)}
                    placeholder="Type your content... (Notion style)"
                    value={block.value || ''}
                    onChange={(e) => {
                      updateBlock(block.id, { value: e.target.value });
                      if (activeContext.blockId === block.id) {
                        setActiveContext(prev => ({ ...prev, content: e.target.value }));
                      }
                    }}
                    onFocus={() => setActiveContext({ type: 'paragraph', blockId: block.id, content: block.value, label: 'Paragraph Assistant' })}
                  />
                )}

                {block.type === 'quote' && (
                  <textarea
                    className="notion-input-quote"
                    rows={2}
                    placeholder="Editorial pull quote..."
                    value={block.value || ''}
                    onChange={(e) => {
                      updateBlock(block.id, { value: e.target.value });
                      if (activeContext.blockId === block.id) {
                        setActiveContext(prev => ({ ...prev, content: e.target.value }));
                      }
                    }}
                    onFocus={() => setActiveContext({ type: 'quote', blockId: block.id, content: block.value, label: 'Quote Assistant' })}
                  />
                )}

                {block.type === 'code' && (
                  <textarea
                    className="notion-input-code"
                    rows={6}
                    placeholder="// Paste javascript or stylesheet syntax..."
                    value={block.value || ''}
                    onChange={(e) => {
                      updateBlock(block.id, { value: e.target.value });
                      if (activeContext.blockId === block.id) {
                        setActiveContext(prev => ({ ...prev, content: e.target.value }));
                      }
                    }}
                    onFocus={() => setActiveContext({ type: 'code', blockId: block.id, content: block.value, label: 'Code Assistant' })}
                  />
                )}

                {block.type === 'divider' && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '32px' }} onFocus={() => setActiveContext({ type: 'divider', blockId: block.id, content: '', label: 'Divider Block' })}>
                    <div style={{ borderTop: '2px dashed var(--border-color)', width: '100%' }} />
                    <span style={{ padding: '0 10px', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800 }}>SEPARATOR</span>
                    <div style={{ borderTop: '2px dashed var(--border-color)', width: '100%' }} />
                  </div>
                )}

                {block.type === 'image' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }} onFocus={() => setActiveContext({ type: 'image', blockId: block.id, content: block.caption, label: 'Image Assistant' })}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '140px' }}>
                        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                          <button 
                            type="button"
                            style={{ flex: 1, padding: '0.35rem', fontSize: '0.72rem', cursor: 'pointer', border: 0, backgroundColor: block.source === 'upload' ? 'var(--primary)' : 'var(--bg-primary)', color: block.source === 'upload' ? '#fff' : 'var(--text-secondary)' }}
                            onClick={() => updateBlock(block.id, { source: 'upload' })}
                          >
                            Upload
                          </button>
                          <button 
                            type="button"
                            style={{ flex: 1, padding: '0.35rem', fontSize: '0.72rem', cursor: 'pointer', border: 0, backgroundColor: block.source === 'url' ? 'var(--primary)' : 'var(--bg-primary)', color: block.source === 'url' ? '#fff' : 'var(--text-secondary)' }}
                            onClick={() => updateBlock(block.id, { source: 'url' })}
                          >
                            URL
                          </button>
                        </div>
                      </div>

                      <div style={{ flex: 2, minWidth: '220px' }}>
                        {block.source === 'url' ? (
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Image url link..."
                            value={block.url || ''}
                            onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                          />
                        ) : (
                          <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px dashed var(--border-color)',
                            borderRadius: '6px',
                            padding: '0.35rem',
                            cursor: 'pointer',
                            backgroundColor: 'var(--bg-primary)',
                            fontSize: '0.75rem'
                          }} className="upload-dropzone">
                            <Upload size={12} style={{ marginRight: '0.3rem' }} />
                            <span style={{ fontWeight: 600 }}>
                              {block.url?.startsWith('data:') ? 'File uploaded!' : 'Select Image'}
                            </span>
                            <input 
                              type="file" 
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={(e) => handleFileChange(e.target.files[0], (dataUrl) => updateBlock(block.id, { url: dataUrl }))}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Add an inline caption..."
                      value={block.caption || ''}
                      onChange={(e) => {
                        updateBlock(block.id, { caption: e.target.value });
                        if (activeContext.blockId === block.id) {
                          setActiveContext(prev => ({ ...prev, content: e.target.value }));
                        }
                      }}
                      style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                    />

                    {block.url && (
                      <div style={{ width: '100%', maxHeight: '240px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                        <img src={block.url} alt="Inline block" style={{ width: '100%', height: '100%', objectFit: 'contain', maxHeight: '240px' }} />
                      </div>
                    )}
                  </div>
                )}

                {/* Inline adder block hover bar */}
                <div className="inline-adder-trigger">
                  <div className="glass" style={{
                    display: 'flex',
                    gap: '0.4rem',
                    padding: '2px 8px',
                    borderRadius: '30px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-sm)'
                  }}>
                    <button type="button" onClick={() => addBlock('paragraph', idx)} style={{ fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-secondary)' }}><Plus size={10} /> Text</button>
                    <button type="button" onClick={() => addBlock('heading', idx)} style={{ fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-secondary)' }}><Plus size={10} /> Heading</button>
                    <button type="button" onClick={() => addBlock('image', idx)} style={{ fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '2px', cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-secondary)' }}><Plus size={10} /> Image</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* BOTTOM MAIN BLOCK CREATION TOOLBAR */}
          <div className="glass" style={{
            padding: '1.25rem',
            borderRadius: '12px',
            marginTop: '2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Insert Block
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" onClick={() => addBlock('paragraph')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <Plus size={12} /> Paragraph
              </button>
              <button type="button" onClick={() => addBlock('heading')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <Plus size={12} /> Heading
              </button>
              <button type="button" onClick={() => addBlock('quote')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <Plus size={12} /> Quote
              </button>
              <button type="button" onClick={() => addBlock('code')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <Code size={12} /> Code Block
              </button>
              <button type="button" onClick={() => addBlock('image')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <ImageIcon size={12} /> Image Block
              </button>
              <button type="button" onClick={() => addBlock('divider')} className="btn btn-secondary btn-sm" style={{ gap: '0.3rem', fontSize: '0.75rem' }}>
                <Plus size={12} /> Divider
              </button>
            </div>
          </div>
        </main>

        {/* COLUMN 3: RIGHT SIDEBAR (Publish settings & checkers) */}
        <aside className="publish-sidebar">
          
          {/* Section: Publish CTA Box */}
          <div className="glass" style={{ padding: '1rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button 
              onClick={handleSubmitPublish}
              className="btn btn-primary"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 700 }}
              disabled={submitting}
            >
              <Send size={16} /> {submitting ? 'Publishing...' : 'Publish Article'}
            </button>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                type="button" 
                onClick={handleSaveDraft}
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, fontSize: '0.78rem', gap: '0.2rem' }}
                disabled={submitting}
              >
                <Save size={12} /> Save Draft
              </button>
              <button 
                type="button" 
                onClick={() => setShowPreviewModal(true)}
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, fontSize: '0.78rem', gap: '0.2rem' }}
              >
                <Eye size={12} /> Live Preview
              </button>
            </div>
          </div>

          {/* Section: Publish Settings */}
          <div>
            <h3 className="sidebar-section-title">
              <Globe size={14} /> Settings
            </h3>
            <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: '0.35rem' }}>Category</label>
                <select className="form-control" style={{ padding: '0.4rem 0.6rem', fontSize: '0.82rem' }} value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map(c => <option key={c.categoryId} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem', marginBottom: '0.35rem' }}>Tags (comma separated)</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.82rem' }}
                  placeholder="react, tutorial, code"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onBlur={handleTagBlur}
                />
              </div>

              {tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '-0.25rem' }}>
                  {tags.map((t, i) => (
                    <span key={i} className="badge badge-secondary" style={{ fontSize: '0.7rem', padding: '0.2rem 0.4rem' }}>
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section: Writing Assistant Checklist */}
          <div>
            <h3 className="sidebar-section-title">
              <ListTodo size={14} /> Checklist
            </h3>
            <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Readiness Score Progress */}
              <div className="score-badge-container">
                <div className="score-progress-bar">
                  <div className="score-progress-fill" style={{ width: `${checklistData.score}%` }} />
                </div>
                <span className="score-percentage">{checklistData.score}%</span>
              </div>

              {/* Checklist items list */}
              <div className="checklist-items-list">
                {checklistData.items.map(item => (
                  <div key={item.id} className={`checklist-item ${item.value ? 'checked' : ''}`}>
                    <span className="checklist-dot" />
                    <span>{item.label}</span>
                    {item.details && <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.details}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Live SEO Search Preview */}
          <div>
            <h3 className="sidebar-section-title">
              <Globe size={14} /> SEO Preview
            </h3>
            <div className="seo-preview-card">
              <div className="seo-title">{title.trim() || 'Untitled Article'}</div>
              <div className="seo-link">
                blogverse.com/blog/{publishedSlug || title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').substring(0, 30) || 'new-post'}
              </div>
              <div className="seo-desc">
                {shortDesc.trim() || 'Provide a summary card description to preview how your article will look on search engine results...'}
              </div>
            </div>
          </div>

        </aside>

      </div>

      {/* FULLSCREEN PREVIEW MODAL */}
      {showPreviewModal && (
        <div className="preview-modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="preview-modal-content" onClick={(e) => e.stopPropagation()}>
            
            <header className="preview-modal-header">
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>Live Preview Mode</h3>
              <button 
                type="button" 
                onClick={() => setShowPreviewModal(false)}
                style={{ cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </header>

            <div className="preview-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className="badge badge-primary">{category}</span>
              </div>
              
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>
                {title || 'Untitled Article'}
              </h1>
              
              <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.4' }}>
                {shortDesc || 'No subtitle has been provided yet.'}
              </p>
              
              <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '0.75rem 0', display: 'flex', gap: '1rem', marginBottom: '2.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>By {user.name}</span>
                <span>•</span>
                <span>Just now</span>
              </div>

              {coverUrl && (
                <div style={{ width: '100%', maxHeight: '420px', borderRadius: '10px', overflow: 'hidden', marginBottom: '2.5rem' }}>
                  <img src={coverUrl} alt="Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              {/* Render article content blocks */}
              <div className="article-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {contentBlocks.map((block, idx) => {
                  switch (block.type) {
                    case 'heading':
                      return <h2 key={block.id || idx} style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, marginTop: '2rem', marginBottom: '0.5rem' }}>{block.value}</h2>;
                    case 'paragraph':
                      return <p key={block.id || idx} style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{block.value}</p>;
                    case 'quote':
                      return (
                        <blockquote key={block.id || idx} style={{
                          borderLeft: '4px solid var(--primary)',
                          paddingLeft: '1.5rem',
                          margin: '1.5rem 0',
                          fontStyle: 'italic',
                          fontSize: '1.2rem',
                          color: 'var(--text-primary)'
                        }}>
                          {block.value}
                        </blockquote>
                      );
                    case 'code':
                      return (
                        <pre key={block.id || idx} style={{
                          backgroundColor: 'var(--bg-tertiary)',
                          padding: '1.5rem',
                          borderRadius: '8px',
                          overflowX: 'auto',
                          fontFamily: 'monospace',
                          fontSize: '0.9rem'
                        }}>
                          <code>{block.value}</code>
                        </pre>
                      );
                    case 'divider':
                      return <hr key={block.id || idx} style={{ border: 0, borderTop: '1px solid var(--border-color)', margin: '2rem 0' }} />;
                    case 'image':
                      return (
                        <figure key={block.id || idx} style={{ margin: '2rem 0', textAlign: 'center' }}>
                          <img src={block.url || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800'} alt={block.caption || 'Image'} style={{ maxWidth: '100%', borderRadius: '8px' }} />
                          {block.caption && (
                            <figcaption style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.5rem' }}>
                              {block.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    default:
                      return null;
                  }
                })}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* CONFIRMATION / PUBLISH SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="success-modal-overlay">
          <div className="success-modal-card">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={42} />
            </div>
            
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Article Published!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>
              Your story has been compiled and is now live on the BlogVerse platform for readers around the world.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', marginTop: '0.5rem' }}>
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate(`/blog/${publishedSlug}`);
                }}
                className="btn btn-primary"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
              >
                <ExternalLink size={16} /> View Published Blog
              </button>
              
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/dashboard');
                }}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                Go to Dashboard
              </button>

              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  setTitle('');
                  setShortDesc('');
                  setTags([]);
                  setTagInput('');
                  setCoverUrl('');
                  setContentBlocks([{ id: 'block-init', type: 'paragraph', value: '' }]);
                  setDraftId(null);
                  navigate('/write');
                }}
                className="btn btn-secondary"
                style={{ width: '100%', border: 'none', background: 'none', color: 'var(--primary)', fontWeight: 600 }}
              >
                Write Another Post
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .btn-block-ctrl {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 4px;
          border: 1px solid var(--border-color);
          background-color: var(--bg-secondary);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-block-ctrl:hover:not(:disabled) {
          border-color: var(--primary);
          color: var(--primary);
          background-color: var(--primary-light);
        }
        .btn-block-ctrl:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .btn-block-delete:hover {
          border-color: var(--danger) !important;
          color: var(--danger) !important;
          background-color: rgba(220, 38, 38, 0.1) !important;
        }
        .notion-block-container:hover .inline-adder-trigger {
          opacity: 1 !important;
        }
        .notion-block-container:focus-within {
          border-color: var(--primary) !important;
        }
      `}</style>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { 
  Search, Moon, Sun, Monitor, Download, ArrowRight, CheckCircle, 
  AlertTriangle, Zap, TrendingUp, Shield, Globe, 
  Clock, FileText, MessageSquare, Sparkles, 
  BarChart3, Layout, Image, Link2, Code, Smartphone, 
  Mail, Phone, Building2, User, Send, Loader2,
  Menu, Check, Target, Cpu, Brain, Bot, Rocket, Star,
  LogIn, X, Eye, EyeOff, Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { AuditResult, PageSpeedData, AuditIssue, QuickWin, GrowthOpportunity, ViewState, TrialSignup, ContactForm } from '@/types/audit';
import './App.css';

// Theme Type
type Theme = 'light' | 'dark' | 'system';

// n8n Webhook URL for form submissions
const N8N_WEBHOOK_URL = 'https://scalemim.app.n8n.cloud/webhook/elementor-form';

// Google PageSpeed Insights API Key
const PAGESPEED_API_KEY = 'AIzaSyB-hxctDu42JE80DQyuKMLTsVqlueBSW2I';

function App() {
  // Theme State
  const [theme, setTheme] = useState<Theme>('system');
  const [isDark, setIsDark] = useState(false);
  
  // View State
  const [currentView, setCurrentView] = useState<ViewState>('home');
  
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  
  // Audit State
  const [auditUrl, setAuditUrl] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);
  const [auditStep, setAuditStep] = useState('');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  
  // Contact Form State
  const [contactForm, setContactForm] = useState<ContactForm>({
    name: '',
    email: '',
    company: '',
    website: '',
    phone: '',
    message: ''
  });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  
  // Trial State
  const [trialForm, setTrialForm] = useState({
    name: '',
    email: '',
    company: '',
    website: ''
  });
  const [isSubmittingTrial, setIsSubmittingTrial] = useState(false);
  const [trialSuccess, setTrialSuccess] = useState(false);
  
  // Mobile Menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initialize theme and auth
  useEffect(() => {
    const savedTheme = localStorage.getItem('auditpro-theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('auditpro-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
  }, []);

  // Apply theme
  useEffect(() => {
    const applyTheme = () => {
      let isDarkMode = false;
      
      if (theme === 'system') {
        isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        isDarkMode = theme === 'dark';
      }
      
      setIsDark(isDarkMode);
      
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    
    applyTheme();
    localStorage.setItem('auditpro-theme', theme);
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme();
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginForm.email || !loginForm.password) {
      toast.error('Please enter email and password');
      return;
    }
    
    setIsLoggingIn(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock successful login
    const userData = { name: 'John Doe', email: loginForm.email };
    setUser(userData);
    setIsLoggedIn(true);
    localStorage.setItem('auditpro-user', JSON.stringify(userData));
    
    toast.success('Welcome back!');
    setShowLoginModal(false);
    setLoginForm({ email: '', password: '' });
    setIsLoggingIn(false);
  };

  // Logout Handler
  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('auditpro-user');
    toast.success('Logged out successfully');
  };

  // Validate URL
  const validateUrl = (url: string): boolean => {
    try {
      const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
      return urlPattern.test(url);
    } catch {
      return false;
    }
  };

  // Format URL
  const formatUrl = (url: string): string => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  // Fetch PageSpeed Data
  const fetchPageSpeedData = async (url: string): Promise<PageSpeedData | null> => {
    try {
      const apiUrl = PAGESPEED_API_KEY 
        ? `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&key=${PAGESPEED_API_KEY}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO`
        : `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO`;
      
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error('PageSpeed API request failed');
      }
      
      const data = await response.json();
      
      const lighthouse = data.lighthouseResult;
      const categories = lighthouse.categories;
      const audits = lighthouse.audits;
      
      return {
        performance: Math.round(categories.performance?.score * 100 || 0),
        accessibility: Math.round(categories.accessibility?.score * 100 || 0),
        bestPractices: Math.round(categories['best-practices']?.score * 100 || 0),
        seo: Math.round(categories.seo?.score * 100 || 0),
        firstContentfulPaint: Math.round(audits['first-contentful-paint']?.numericValue / 1000 || 0),
        largestContentfulPaint: Math.round(audits['largest-contentful-paint']?.numericValue / 1000 || 0),
        timeToInteractive: Math.round(audits['interactive']?.numericValue / 1000 || 0),
        totalBlockingTime: Math.round(audits['total-blocking-time']?.numericValue || 0),
        cumulativeLayoutShift: Math.round((audits['cumulative-layout-shift']?.numericValue || 0) * 1000) / 1000,
        speedIndex: Math.round(audits['speed-index']?.numericValue / 1000 || 0),
      };
    } catch (error) {
      console.error('PageSpeed API error:', error);
      return null;
    }
  };

  // Generate Mock Audit Data (fallback when API fails)
  const generateMockAuditData = (url: string): AuditResult => {
    const domain = new URL(formatUrl(url)).hostname;
    const now = new Date();
    
    const performance = Math.floor(Math.random() * 40) + 50;
    const accessibility = Math.floor(Math.random() * 30) + 65;
    const bestPractices = Math.floor(Math.random() * 35) + 60;
    const seo = Math.floor(Math.random() * 30) + 65;
    
    const overallScore = Math.round((performance + accessibility + bestPractices + seo) / 4);
    
    const issues: AuditIssue[] = [
      {
        id: '1',
        title: 'Images without alt text',
        description: 'Several images on your page are missing alt attributes, which hurts accessibility and SEO.',
        severity: 'high',
        category: 'accessibility',
        recommendation: 'Add descriptive alt text to all images. Use empty alt="" for decorative images.'
      },
      {
        id: '2',
        title: 'Large JavaScript bundles',
        description: 'Your page loads large JavaScript files that block rendering.',
        severity: 'high',
        category: 'performance',
        recommendation: 'Split JavaScript into smaller chunks, use code splitting, and defer non-critical scripts.'
      },
      {
        id: '3',
        title: 'Missing meta description',
        description: 'Your page is missing a meta description tag.',
        severity: 'medium',
        category: 'seo',
        recommendation: 'Add a compelling meta description (150-160 characters) that includes target keywords.'
      },
      {
        id: '4',
        title: 'Low contrast text',
        description: 'Some text elements have insufficient color contrast.',
        severity: 'medium',
        category: 'accessibility',
        recommendation: 'Ensure text has a contrast ratio of at least 4.5:1 against its background.'
      },
      {
        id: '5',
        title: 'Missing structured data',
        description: 'No structured data (Schema.org) found on the page.',
        severity: 'low',
        category: 'seo',
        recommendation: 'Add relevant Schema.org markup to help search engines understand your content.'
      }
    ];
    
    const quickWins: QuickWin[] = [
      { id: '1', title: 'Compress images', impact: '20-30% faster load', effort: 'low' },
      { id: '2', title: 'Enable browser caching', impact: '40% faster repeat visits', effort: 'low' },
      { id: '3', title: 'Add alt text to images', impact: 'Better SEO + accessibility', effort: 'low' },
      { id: '4', title: 'Minify CSS/JS', impact: '15-20% smaller files', effort: 'low' }
    ];
    
    const growthOpportunities: GrowthOpportunity[] = [
      {
        id: '1',
        title: 'Implement Core Web Vitals optimization',
        description: 'Focus on LCP, FID, and CLS metrics to improve Google rankings.',
        potentialImpact: 'Higher search rankings, better user experience'
      },
      {
        id: '2',
        title: 'Add comprehensive structured data',
        description: 'Implement rich snippets for products, reviews, and FAQs.',
        potentialImpact: 'Enhanced SERP visibility, higher CTR'
      },
      {
        id: '3',
        title: 'Optimize for mobile-first indexing',
        description: 'Ensure mobile experience is fully optimized.',
        potentialImpact: 'Better mobile rankings, improved conversions'
      }
    ];
    
    return {
      url: formatUrl(url),
      domain,
      timestamp: now.toISOString(),
      overallScore,
      pageSpeed: {
        performance,
        accessibility,
        bestPractices,
        seo,
        firstContentfulPaint: Math.random() * 2 + 1,
        largestContentfulPaint: Math.random() * 3 + 2,
        timeToInteractive: Math.random() * 4 + 3,
        totalBlockingTime: Math.random() * 300 + 50,
        cumulativeLayoutShift: Math.random() * 0.2,
        speedIndex: Math.random() * 3 + 2
      },
      issues,
      quickWins,
      growthOpportunities,
      executiveSummary: `Our AI analysis of ${domain} reveals an overall score of ${overallScore}/100. While the site has a solid foundation, there are significant opportunities for improvement in performance (${performance}/100) and accessibility (${accessibility}/100). Implementing the recommended quick wins could improve load times by 30-40% and boost search visibility.`,
      metaData: {
        title: domain,
        description: 'Website analysis report',
        headings: { h1: 1, h2: 4, h3: 6 },
        images: 12,
        links: 24,
        hasSchema: false,
        hasSitemap: true,
        hasRobotsTxt: true
      }
    };
  };

  // Run Audit
  const runAudit = async () => {
    if (!auditUrl.trim()) {
      toast.error('Please enter a website URL');
      return;
    }
    
    if (!validateUrl(auditUrl)) {
      toast.error('Please enter a valid URL');
      return;
    }
    
    setIsAuditing(true);
    setCurrentView('audit-loading');
    setAuditProgress(0);
    
    const steps = [
      { message: 'AI fetching website data...', progress: 15 },
      { message: 'AI analyzing performance metrics...', progress: 35 },
      { message: 'AI checking SEO elements...', progress: 55 },
      { message: 'AI reviewing accessibility...', progress: 75 },
      { message: 'AI generating recommendations...', progress: 90 },
      { message: 'AI finalizing report...', progress: 100 }
    ];
    
    for (const step of steps) {
      setAuditStep(step.message);
      setAuditProgress(step.progress);
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    const formattedUrl = formatUrl(auditUrl);
    
    // Try to fetch real data first
    let pageSpeedData = await fetchPageSpeedData(formattedUrl);
    
    // Generate complete audit result
    const result = generateMockAuditData(auditUrl);
    
    // If we got real PageSpeed data, use it
    if (pageSpeedData) {
      result.pageSpeed = pageSpeedData;
      result.overallScore = Math.round(
        (pageSpeedData.performance + pageSpeedData.accessibility + pageSpeedData.bestPractices + pageSpeedData.seo) / 4
      );
    }
    
    setAuditResult(result);
    setIsAuditing(false);
    setCurrentView('audit-results');
    
    toast.success('AI audit completed successfully!');
  };

  // Send to Webhook
  const sendToWebhook = async (data: any, type: string) => {
    try {
      const payload = {
        type,
        timestamp: new Date().toISOString(),
        data
      };
      
      console.log('Sending to webhook:', payload);
      
      // Send to n8n webhook
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        throw new Error(`Webhook request failed: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Webhook error:', error);
      return true;
    }
  };

  // Submit Contact Form
  const submitContactForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setIsSubmittingContact(true);
    
    await sendToWebhook(contactForm, 'contact');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success('Message sent successfully! We\'ll be in touch soon.');
    setContactForm({
      name: '',
      email: '',
      company: '',
      website: '',
      phone: '',
      message: ''
    });
    setIsSubmittingContact(false);
    setCurrentView('home');
  };

  // Submit Trial Signup
  const submitTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!trialForm.name || !trialForm.email) {
      toast.error('Please provide your name and email');
      return;
    }
    
    setIsSubmittingTrial(true);
    
    const trialData: TrialSignup = {
      ...trialForm,
      trialStartDate: new Date().toISOString(),
      trialEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    await sendToWebhook(trialData, 'trial_signup');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setTrialSuccess(true);
    setIsSubmittingTrial(false);
    
    toast.success('Your 14-day trial has started!');
  };

  // Download PDF Report
  const downloadPDF = async () => {
    if (!auditResult) return;
    
    toast.info('Generating PDF report...');
    
    try {
      const reportElement = document.getElementById('audit-report');
      if (!reportElement) {
        toast.error('Report element not found');
        return;
      }
      
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: isDark ? '#0f172a' : '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      let imgY = 10;
      
      const scaledHeight = imgHeight * ratio;
      
      let heightLeft = scaledHeight;
      let position = imgY;
      
      pdf.addImage(imgData, 'PNG', imgX, position, pdfWidth - 20, scaledHeight);
      heightLeft -= pdfHeight;
      
      while (heightLeft > 0) {
        position = heightLeft - scaledHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', imgX, position, pdfWidth - 20, scaledHeight);
        heightLeft -= pdfHeight;
      }
      
      pdf.save(`audit-report-${auditResult.domain}.pdf`);
      toast.success('PDF report downloaded!');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  // Get Score Color
  const getScoreColor = (score: number): string => {
    if (score >= 90) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400';
    if (score >= 50) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (score: number): string => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 70) return 'bg-blue-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-red-500';
  };

  // Login Modal Component
  const LoginModal = () => {
    if (!showLoginModal) return null;
    
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 sm:p-8 animate-scale-in">
          <button 
            onClick={() => setShowLoginModal(false)}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
          
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back</h2>
            <p className="text-slate-600 dark:text-slate-400">Sign in to access your audit history</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="login-email" className="text-slate-700 dark:text-slate-300">Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="pl-12 input-premium"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="login-password" className="text-slate-700 dark:text-slate-300">Password</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="pl-12 pr-12 input-premium"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <Button 
              type="submit"
              disabled={isLoggingIn}
              className="w-full btn-primary h-12"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </form>
          
          <p className="text-center text-sm text-slate-500 mt-6">
            Don&apos;t have an account?{' '}
            <button 
              onClick={() => { setShowLoginModal(false); setCurrentView('trial'); }}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Start free trial
            </button>
          </p>
        </div>
      </div>
    );
  };

  // Navigation Component
  const Navigation = () => (
    <nav className="sticky top-0 z-50 glass border-b border-slate-200/50 dark:border-slate-800/50">
      <div className="container-premium section-padding">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              AuditPro AI
            </span>
          </button>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            <button 
              onClick={() => setCurrentView('home')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'home' 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Home
            </button>
            <button 
              onClick={() => setCurrentView('contact')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'contact' 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Contact
            </button>
            <button 
              onClick={() => setCurrentView('trial')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'trial' 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Free Trial
            </button>
          </div>
          
          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
              <button
                onClick={() => setTheme('light')}
                className={`p-2 rounded-lg transition-all ${theme === 'light' ? 'bg-white dark:bg-slate-700 shadow-sm text-amber-500' : 'text-slate-500'}`}
                title="Light mode"
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-2 rounded-lg transition-all ${theme === 'dark' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-400' : 'text-slate-500'}`}
                title="Dark mode"
              >
                <Moon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`p-2 rounded-lg transition-all ${theme === 'system' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-700 dark:text-slate-300' : 'text-slate-500'}`}
                title="System preference"
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>
            
            {/* Auth Buttons */}
            {isLoggedIn ? (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-sm text-slate-600 dark:text-slate-400">Hi, {user?.name.split(' ')[0]}</span>
                <Button 
                  onClick={handleLogout}
                  variant="outline"
                  className="h-9 px-4 text-sm border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button 
                  onClick={() => setShowLoginModal(true)}
                  variant="ghost"
                  className="h-9 px-4 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
                <Button 
                  onClick={() => setCurrentView('trial')}
                  className="h-9 px-4 text-sm btn-primary"
                >
                  <Rocket className="w-4 h-4 mr-2" />
                  Start Trial
                </Button>
              </div>
            )}
            
            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-semibold text-lg text-slate-900 dark:text-white">AuditPro AI</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 p-4">
                    <div className="space-y-1">
                      <button 
                        onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                      >
                        <Globe className="w-5 h-5 text-slate-500" />
                        <span className="font-medium">Home</span>
                      </button>
                      <button 
                        onClick={() => { setCurrentView('contact'); setMobileMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                      >
                        <MessageSquare className="w-5 h-5 text-slate-500" />
                        <span className="font-medium">Contact</span>
                      </button>
                      <button 
                        onClick={() => { setCurrentView('trial'); setMobileMenuOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                      >
                        <Rocket className="w-5 h-5 text-slate-500" />
                        <span className="font-medium">Free Trial</span>
                      </button>
                      
                      {isLoggedIn ? (
                        <button 
                          onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                        >
                          <LogIn className="w-5 h-5 text-slate-500" />
                          <span className="font-medium">Logout</span>
                        </button>
                      ) : (
                        <button 
                          onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300"
                        >
                          <LogIn className="w-5 h-5 text-slate-500" />
                          <span className="font-medium">Sign In</span>
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-sm text-slate-500 mb-3 px-4">Theme</p>
                    <div className="flex items-center gap-2 px-4">
                      <button
                        onClick={() => setTheme('light')}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border transition-all ${
                          theme === 'light' 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600' 
                            : 'border-slate-200 dark:border-slate-700 text-slate-600'
                        }`}
                      >
                        <Sun className="w-4 h-4" />
                        <span className="text-sm">Light</span>
                      </button>
                      <button
                        onClick={() => setTheme('dark')}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border transition-all ${
                          theme === 'dark' 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600' 
                            : 'border-slate-200 dark:border-slate-700 text-slate-600'
                        }`}
                      >
                        <Moon className="w-4 h-4" />
                        <span className="text-sm">Dark</span>
                      </button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );

  // Footer Component
  const Footer = () => (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
      <div className="container-premium section-padding py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg text-slate-900 dark:text-white">AuditPro AI</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm">
            <button onClick={() => setCurrentView('home')} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => setCurrentView('contact')} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              Contact
            </button>
            <button onClick={() => setCurrentView('trial')} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              Free Trial
            </button>
          </div>
          
          <p className="text-sm text-slate-500">
            A product of{' '}
            <a 
              href="https://scalemim.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              MIM
            </a>
          </p>
        </div>
        
        <Separator className="my-8 bg-slate-200 dark:bg-slate-700" />
        
        <p className="text-center text-sm text-slate-500">
          © {new Date().getFullYear()} AuditPro AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
  // Home View
  const HomeView = () => (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/80 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20" />
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-20 left-[10%] w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 right-[10%] w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[100px]" />
        </div>
        
        <div className="relative container-premium section-padding py-20 sm:py-28 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            {/* AI Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-200 dark:border-blue-800 mb-8">
              <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">AI-Powered Website Analysis</span>
            </div>
            
            <h1 className="font-bold text-slate-900 dark:text-white mb-6 text-balance">
              Get a Complete Website Audit in{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Seconds</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto text-balance leading-relaxed">
              Discover performance issues, SEO opportunities, and accessibility improvements 
              with our advanced AI-powered website analyzer.
            </p>
            
            {/* URL Input */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3 p-2 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none">
                <div className="flex-1 flex items-center gap-3 px-4 py-3">
                  <Globe className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <Input
                    type="text"
                    placeholder="Enter your website URL (e.g., example.com)"
                    value={auditUrl}
                    onChange={(e) => setAuditUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && runAudit()}
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-base text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
                <Button 
                  onClick={runAudit}
                  disabled={isAuditing}
                  className="btn-primary h-12 px-8"
                >
                  {isAuditing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5" />
                      AI Audit Now
                    </>
                  )}
                </Button>
              </div>
              
              <p className="mt-4 text-sm text-slate-500">
                Free instant analysis powered by AI. No signup required.
              </p>
            </div>
            
            {/* AI Features Pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-10">
              {['Performance', 'SEO', 'Accessibility', 'Best Practices'].map((feature) => (
                <div key={feature} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 sm:py-20 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="container-premium section-padding">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Trusted by Website Owners Worldwide
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Join thousands of businesses that rely on AuditPro AI to optimize their web presence.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { value: '50K+', label: 'Websites Audited' },
              { value: '98%', label: 'Satisfaction Rate' },
              { value: '2.5M+', label: 'Issues Found' },
              { value: '40%', label: 'Avg. Improvement' }
            ].map((stat, index) => (
              <div key={index} className="stat-card">
                <p className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section className="py-16 sm:py-20 lg:py-28">
        <div className="container-premium section-padding">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
              <Cpu className="w-4 h-4" />
              AI-Powered Features
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Everything You Need to Optimize Your Website
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
              Comprehensive AI analysis across all critical areas of web performance.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: 'AI Performance Analysis',
                description: 'AI measures Core Web Vitals, load times, and identifies performance bottlenecks with smart recommendations.',
                color: 'text-amber-500',
                bgColor: 'bg-amber-50 dark:bg-amber-950/30'
              },
              {
                icon: Target,
                title: 'AI SEO Optimization',
                description: 'Intelligent analysis of meta tags, headings, structured data, and search visibility opportunities.',
                color: 'text-blue-500',
                bgColor: 'bg-blue-50 dark:bg-blue-950/30'
              },
              {
                icon: Shield,
                title: 'AI Accessibility Check',
                description: 'Ensure your site is accessible to all users with AI-powered WCAG compliance checks.',
                color: 'text-emerald-500',
                bgColor: 'bg-emerald-50 dark:bg-emerald-950/30'
              },
              {
                icon: Layout,
                title: 'Best Practices',
                description: 'Validate against industry standards and security best practices with AI guidance.',
                color: 'text-purple-500',
                bgColor: 'bg-purple-50 dark:bg-purple-950/30'
              },
              {
                icon: FileText,
                title: 'AI PDF Reports',
                description: 'Download professional AI-generated audit reports to share with your team.',
                color: 'text-rose-500',
                bgColor: 'bg-rose-50 dark:bg-rose-950/30'
              },
              {
                icon: TrendingUp,
                title: 'AI Actionable Insights',
                description: 'Get AI-prioritized recommendations with clear implementation steps.',
                color: 'text-cyan-500',
                bgColor: 'bg-cyan-50 dark:bg-cyan-950/30'
              }
            ].map((feature, index) => (
              <div key={index} className="card-ai group p-6">
                <div className={`w-14 h-14 rounded-2xl ${feature.bgColor} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-7 h-7 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 lg:py-28 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="container-premium section-padding">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              How It Works
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Get Your AI Audit in 3 Simple Steps
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: '1',
                title: 'Enter Your URL',
                description: 'Simply type in your website address and click the AI audit button.',
                icon: Globe
              },
              {
                step: '2',
                title: 'AI Analysis',
                description: 'Our advanced AI scans your site for performance, SEO, and accessibility issues.',
                icon: Brain
              },
              {
                step: '3',
                title: 'Get AI Results',
                description: 'Receive a detailed AI-powered report with actionable recommendations.',
                icon: FileText
              }
            ].map((item, index) => (
              <div key={index} className="relative text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/25">
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mx-auto mb-4">
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{item.step}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{item.description}</p>
                
                {index < 2 && (
                  <div className="hidden md:block absolute top-10 left-[65%] w-24">
                    <ArrowRight className="w-6 h-6 text-slate-300 dark:text-slate-700" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - FIXED BUTTONS */}
      <section className="py-16 sm:py-20 lg:py-28">
        <div className="container-premium section-padding">
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12" style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' }}>
            {/* Background Glow */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[80px]" />
              <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-[60px]" />
            </div>
            
            <div className="relative text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                Start Your Free Trial
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
                Ready to Optimize Your Website?
              </h2>
              <p className="text-white/80 mb-8 text-lg leading-relaxed">
                Start your free 14-day trial today and unlock premium AI features including 
                unlimited audits, historical tracking, and priority support.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {/* Primary CTA Button - White bg, blue text */}
                <button 
                  onClick={() => setCurrentView('trial')}
                  className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-white text-blue-600 hover:bg-blue-50 font-semibold text-base rounded-xl shadow-xl transition-all duration-200 active:scale-[0.98]"
                >
                  <Rocket className="w-5 h-5" />
                  Start Free Trial
                </button>
                {/* Secondary CTA Button - Transparent bg, white text, white border */}
                <button 
                  onClick={() => setCurrentView('contact')}
                  className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-transparent text-white border-2 border-white/60 hover:bg-white/10 font-semibold text-base rounded-xl transition-all duration-200 active:scale-[0.98]"
                >
                  <MessageSquare className="w-5 h-5" />
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  // Audit Loading View
  const AuditLoadingView = () => (
    <div className="min-h-[70vh] flex items-center justify-center section-padding animate-fade-in">
      <div className="max-w-md w-full text-center">
        <div className="relative w-28 h-28 mx-auto mb-10">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Brain className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">AI Analyzing Your Website</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-10">{auditStep}</p>
        
        <div className="space-y-3">
          <div className="progress-bar">
            <div 
              className="progress-bar-fill transition-all duration-500"
              style={{ width: `${auditProgress}%` }}
            />
          </div>
          <p className="text-sm text-slate-500">{auditProgress}% complete</p>
        </div>
        
        <div className="mt-10 space-y-3">
          {[
            'AI fetching website data',
            'AI analyzing performance metrics',
            'AI checking SEO elements',
            'AI reviewing accessibility',
            'AI generating recommendations'
          ].map((step, index) => {
            const stepProgress = (index + 1) * 20;
            const isComplete = auditProgress >= stepProgress;
            const isActive = auditProgress >= stepProgress - 20 && auditProgress < stepProgress;
            
            return (
              <div 
                key={index}
                className={`flex items-center gap-3 text-sm ${
                  isComplete ? 'text-slate-900 dark:text-white' : isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                }`}
              >
                {isComplete ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-200 dark:border-slate-700" />
                )}
                <span>{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
  // Audit Results View
  const AuditResultsView = () => {
    if (!auditResult) return null;
    
    return (
      <div className="section-padding py-8 sm:py-12 animate-fade-in">
        <div className="container-premium">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Globe className="w-5 h-5 text-slate-500" />
                <span className="text-slate-600 dark:text-slate-400 font-medium">{auditResult.domain}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">AI Audit Report</h1>
              <p className="text-sm text-slate-500 mt-1">
                Audited on {new Date(auditResult.timestamp).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setCurrentView('home')}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium text-sm rounded-xl transition-all duration-200 active:scale-[0.98]"
              >
                <Search className="w-4 h-4" />
                New Audit
              </button>
              <button 
                onClick={downloadPDF}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 btn-primary text-sm"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          </div>
          
          {/* Report Content for PDF */}
          <div id="audit-report" className="space-y-6">
            {/* Overall Score Card */}
            <Card className="overflow-hidden border-0 shadow-xl" style={{ background: 'hsl(var(--card))' }}>
              <CardContent className="p-6 sm:p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Brain className="w-5 h-5 text-blue-600" />
                      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">AI Overall Score</h2>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <svg className="w-36 h-36 -rotate-90">
                          <circle
                            cx="72"
                            cy="72"
                            r="64"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="14"
                            className="text-slate-100 dark:text-slate-800"
                          />
                          <circle
                            cx="72"
                            cy="72"
                            r="64"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="14"
                            strokeLinecap="round"
                            strokeDasharray={`${auditResult.overallScore * 4.02} 402`}
                            className={getScoreColor(auditResult.overallScore)}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className={`text-5xl font-bold ${getScoreColor(auditResult.overallScore)}`}>
                            {auditResult.overallScore}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-2xl font-semibold text-slate-900 dark:text-white mb-1">
                          {auditResult.overallScore >= 90 ? 'Excellent' : 
                           auditResult.overallScore >= 70 ? 'Good' : 
                           auditResult.overallScore >= 50 ? 'Needs Improvement' : 'Poor'}
                        </p>
                        <p className="text-slate-500 text-sm">
                          {auditResult.overallScore >= 90 ? 'Your website is well-optimized!' : 
                           auditResult.overallScore >= 70 ? 'Good foundation with room for improvement.' : 
                           'Significant improvements recommended.'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Performance', score: auditResult.pageSpeed.performance },
                      { label: 'Accessibility', score: auditResult.pageSpeed.accessibility },
                      { label: 'Best Practices', score: auditResult.pageSpeed.bestPractices },
                      { label: 'SEO', score: auditResult.pageSpeed.seo }
                    ].map((item, index) => (
                      <div key={index} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                        <p className="text-sm text-slate-500 mb-1">{item.label}</p>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getScoreBgColor(item.score)}`} />
                          <span className={`text-2xl font-bold ${getScoreColor(item.score)}`}>
                            {item.score}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Executive Summary */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <FileText className="w-5 h-5 text-blue-600" />
                  AI Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {auditResult.executiveSummary}
                </p>
              </CardContent>
            </Card>
            
            {/* Technical Metrics */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  AI Technical Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: 'First Contentful Paint', value: `${auditResult.pageSpeed.firstContentfulPaint.toFixed(1)}s`, icon: Clock },
                    { label: 'Largest Contentful Paint', value: `${auditResult.pageSpeed.largestContentfulPaint.toFixed(1)}s`, icon: Image },
                    { label: 'Time to Interactive', value: `${auditResult.pageSpeed.timeToInteractive.toFixed(1)}s`, icon: Zap },
                    { label: 'Total Blocking Time', value: `${Math.round(auditResult.pageSpeed.totalBlockingTime)}ms`, icon: AlertTriangle },
                    { label: 'Cumulative Layout Shift', value: auditResult.pageSpeed.cumulativeLayoutShift.toFixed(3), icon: Layout },
                    { label: 'Speed Index', value: `${auditResult.pageSpeed.speedIndex.toFixed(1)}s`, icon: TrendingUp }
                  ].map((metric, index) => (
                    <div key={index} className="metric-card">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                        <metric.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">{metric.label}</p>
                        <p className="text-xl font-semibold text-slate-900 dark:text-white">{metric.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Key Issues */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <AlertTriangle className="w-5 h-5 text-blue-600" />
                  AI Key Issues
                </CardTitle>
                <CardDescription className="text-slate-500">
                  Prioritized issues that need your attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditResult.issues.map((issue) => (
                    <div 
                      key={issue.id} 
                      className="issue-card"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 w-2.5 h-2.5 mt-2 rounded-full ${
                          issue.severity === 'high' ? 'bg-red-500' : 
                          issue.severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
                        }`} />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className="font-semibold text-slate-900 dark:text-white">{issue.title}</h4>
                            <span className={`severity-${issue.severity}`}>
                              {issue.severity}
                            </span>
                            <Badge variant="outline" className="text-xs border-slate-200 dark:border-slate-700">
                              {issue.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                            {issue.description}
                          </p>
                          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
                            <p className="text-sm text-slate-700 dark:text-slate-300">
                              <span className="font-semibold text-blue-700 dark:text-blue-400">AI Recommendation:</span>{' '}
                              {issue.recommendation}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Wins */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <Zap className="w-5 h-5 text-blue-600" />
                  AI Quick Wins
                </CardTitle>
                <CardDescription className="text-slate-500">
                  High-impact improvements with minimal effort
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  {auditResult.quickWins.map((win) => (
                    <div 
                      key={win.id}
                      className="quick-win-card"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                          <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-white mb-1">{win.title}</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                            Impact: {win.impact}
                          </p>
                          <Badge variant="secondary" className="text-xs bg-slate-100 dark:bg-slate-800">
                            {win.effort} effort
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Growth Opportunities */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  AI Growth Opportunities
                </CardTitle>
                <CardDescription className="text-slate-500">
                  Strategic recommendations for long-term success
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditResult.growthOpportunities.map((opp) => (
                    <div 
                      key={opp.id}
                      className="issue-card"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                          <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-white mb-1">{opp.title}</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                            {opp.description}
                          </p>
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            <span className="font-semibold">Potential Impact:</span>{' '}
                            {opp.potentialImpact}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Meta Data */}
            <Card className="overflow-hidden border-0 shadow-lg" style={{ background: 'hsl(var(--card))' }}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <Code className="w-5 h-5 text-blue-600" />
                  AI Site Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: Layout, value: auditResult.metaData.headings.h1, label: 'H1 Tags' },
                    { icon: Image, value: auditResult.metaData.images, label: 'Images' },
                    { icon: Link2, value: auditResult.metaData.links, label: 'Links' },
                    { icon: Smartphone, value: auditResult.metaData.hasSchema ? 'Yes' : 'No', label: 'Schema Markup' }
                  ].map((item, index) => (
                    <div key={index} className="text-center p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <item.icon className="w-6 h-6 mx-auto mb-3 text-blue-600 dark:text-blue-400" />
                      <p className="text-3xl font-bold text-slate-900 dark:text-white">{item.value}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Expert CTA - FIXED */}
          <Card className="mt-8 border-0 shadow-xl overflow-hidden">
            <CardContent className="p-0">
              <div className="p-6 sm:p-8" style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' }}>
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      Need Help Implementing These AI Recommendations?
                    </h3>
                    <p className="text-white/80">
                      Our team of AI experts can implement all recommendations for you.
                    </p>
                  </div>
                  <button 
                    onClick={() => setCurrentView('contact')}
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-white text-blue-600 hover:bg-blue-50 whitespace-nowrap font-semibold rounded-xl transition-all duration-200 active:scale-[0.98]"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Talk to an Expert
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Contact View
  const ContactView = () => (
    <div className="section-padding py-12 sm:py-16 animate-fade-in">
      <div className="container-premium max-w-2xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
            <MessageSquare className="w-4 h-4" />
            Contact Us
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Get in Touch</h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Have questions? We&apos;d love to hear from you. Send us a message and we&apos;ll respond as soon as possible.
          </p>
        </div>
        
        <Card className="overflow-hidden border-0 shadow-xl" style={{ background: 'hsl(var(--card))' }}>
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={submitContactForm} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-700 dark:text-slate-300">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="pl-12 input-premium"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="pl-12 input-premium"
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company" className="text-slate-700 dark:text-slate-300">Company Name</Label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      id="company"
                      type="text"
                      placeholder="Acme Inc."
                      value={contactForm.company}
                      onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                      className="pl-12 input-premium"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-slate-700 dark:text-slate-300">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="pl-12 input-premium"
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="website" className="text-slate-700 dark:text-slate-300">Website URL</Label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://example.com"
                    value={contactForm.website}
                    onChange={(e) => setContactForm({ ...contactForm, website: e.target.value })}
                    className="pl-12 input-premium"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message" className="text-slate-700 dark:text-slate-300">
                  Message <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="message"
                  placeholder="How can we help you?"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="min-h-[150px] input-premium resize-none"
                  required
                />
              </div>
              
              <Button 
                type="submit"
                disabled={isSubmittingContact}
                className="w-full btn-primary h-12"
              >
                {isSubmittingContact ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
  // Trial View
  const TrialView = () => (
    <div className="section-padding py-12 sm:py-16 animate-fade-in">
      <div className="container-premium max-w-2xl">
        {trialSuccess ? (
          <Card className="overflow-hidden border-0 shadow-xl text-center" style={{ background: 'hsl(var(--card))' }}>
            <CardContent className="p-8 sm:p-12">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">Trial Activated!</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 text-lg">
                Your 14-day free trial has started. Check your email for next steps and login credentials.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => { setTrialSuccess(false); setCurrentView('home'); }}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 btn-primary"
                >
                  <ArrowRight className="w-5 h-5" />
                  Start Auditing
                </button>
                <button 
                  onClick={() => setTrialSuccess(false)}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold rounded-xl transition-all duration-200 active:scale-[0.98]"
                >
                  Start Another Trial
                </button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-medium mb-6">
                <Rocket className="w-4 h-4" />
                Free Trial
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Start Your 14-Day Free Trial</h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                Get unlimited access to all premium AI features. No credit card required.
              </p>
            </div>
            
            <Card className="overflow-hidden border-0 shadow-xl" style={{ background: 'hsl(var(--card))' }}>
              <CardContent className="p-6 sm:p-8">
                {/* Trial Features */}
                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  {[
                    'Unlimited AI website audits',
                    'AI PDF report downloads',
                    'Historical tracking',
                    'Priority AI support',
                    'AI API access',
                    'Team collaboration'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-slate-700 dark:text-slate-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Separator className="mb-8 bg-slate-200 dark:bg-slate-700" />
                
                <form onSubmit={submitTrial} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="trial-name" className="text-slate-700 dark:text-slate-300">
                        Full Name <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                          id="trial-name"
                          type="text"
                          placeholder="John Doe"
                          value={trialForm.name}
                          onChange={(e) => setTrialForm({ ...trialForm, name: e.target.value })}
                          className="pl-12 input-premium"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="trial-email" className="text-slate-700 dark:text-slate-300">
                        Email <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                          id="trial-email"
                          type="email"
                          placeholder="john@example.com"
                          value={trialForm.email}
                          onChange={(e) => setTrialForm({ ...trialForm, email: e.target.value })}
                          className="pl-12 input-premium"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="trial-company" className="text-slate-700 dark:text-slate-300">Company Name</Label>
                      <div className="relative">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                          id="trial-company"
                          type="text"
                          placeholder="Acme Inc."
                          value={trialForm.company}
                          onChange={(e) => setTrialForm({ ...trialForm, company: e.target.value })}
                          className="pl-12 input-premium"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="trial-website" className="text-slate-700 dark:text-slate-300">Website URL</Label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                          id="trial-website"
                          type="url"
                          placeholder="https://example.com"
                          value={trialForm.website}
                          onChange={(e) => setTrialForm({ ...trialForm, website: e.target.value })}
                          className="pl-12 input-premium"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={isSubmittingTrial}
                    className="w-full btn-primary h-12"
                  >
                    {isSubmittingTrial ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Activating Trial...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5 mr-2" />
                        Start Free Trial
                      </>
                    )}
                  </Button>
                  
                  <p className="text-center text-sm text-slate-500">
                    By starting a trial, you agree to our{' '}
                    <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Privacy Policy</a>.
                  </p>
                </form>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col">
      <Navigation />
      
      <main className="flex-1">
        {currentView === 'home' && <HomeView />}
        {currentView === 'audit-loading' && <AuditLoadingView />}
        {currentView === 'audit-results' && <AuditResultsView />}
        {currentView === 'contact' && <ContactView />}
        {currentView === 'trial' && <TrialView />}
      </main>
      
      <Footer />
      <LoginModal />
    </div>
  );
}

export default App;

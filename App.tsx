import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { InterviewQuestion, TechnicalSolution, AppView, SavedSession, QuestionCategory } from './types';
import { generateInterviewQuestions, generateTechnicalSolution } from './services/geminiService';
import Header from './components/Header';
import Footer from './components/Footer';
import JobInputForm from './components/JobInputForm';
import ProblemSolverForm from './components/ProblemSolverForm';
import LoadingSpinner from './components/LoadingSpinner';
import QuestionCard from './components/QuestionCard';
import CodeBlock from './components/CodeBlock';
import ConfirmationModal from './components/ConfirmationModal';
import { BriefcaseIcon, CodeIcon, BookmarkIcon, LightbulbIcon, TrashIcon } from './components/Icons';

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  // Global state
  const [theme, setTheme] = useState<Theme>('dark');
  const [currentView, setCurrentView] = useState<AppView>(AppView.InterviewPrep);

  // State for Interview Prep
  const [jobRole, setJobRole] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState<boolean>(false);
  const [questionError, setQuestionError] = useState<string | null>(null);

  // State for Problem Solver
  const [solution, setSolution] = useState<TechnicalSolution | null>(null);
  const [solutionLanguage, setSolutionLanguage] = useState<string>('JavaScript');
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solverError, setSolverError] = useState<string | null>(null);

  // State for Saved Sessions
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
  const [sessionToDelete, setSessionToDelete] = useState<number | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    const savedSessionsData = localStorage.getItem('savedSessions');
    if (savedTheme) {
        setTheme(savedTheme);
    }
    if (savedSessionsData) {
        setSavedSessions(JSON.parse(savedSessionsData));
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const handleGenerateQuestions = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobRole.trim() || !jobDescription.trim()) return;

    setIsGeneratingQuestions(true);
    setQuestionError(null);
    setQuestions(null);

    try {
      const generatedQuestions = await generateInterviewQuestions(jobRole, jobDescription);
      setQuestions(generatedQuestions);
    } catch (err: any) {
      setQuestionError(err.message || 'An unknown error occurred.');
    } finally {
      setIsGeneratingQuestions(false);
    }
  }, [jobRole, jobDescription]);

  const handleSolveProblem = useCallback(async (problem: string, language: string) => {
    if (!problem.trim()) return;
    
    setIsSolving(true);
    setSolverError(null);
    setSolution(null);
    setSolutionLanguage(language);
    
    try {
        const generatedSolution = await generateTechnicalSolution(problem, language);
        setSolution(generatedSolution);
    } catch (err: any) {
        setSolverError(err.message || 'An unknown error occurred.');
    } finally {
        setIsSolving(false);
    }
  }, []);
  
  const handleSaveSession = () => {
      if (!questions || !jobRole) return;
      const newSession: SavedSession = {
          id: Date.now(),
          jobRole,
          createdAt: new Date().toLocaleDateString(),
          questions,
      };
      const updatedSessions = [...savedSessions, newSession];
      setSavedSessions(updatedSessions);
      localStorage.setItem('savedSessions', JSON.stringify(updatedSessions));
      alert('Session saved!');
  };

  const handleDeleteRequest = (sessionId: number) => {
    setSessionToDelete(sessionId);
  };

  const handleCloseModal = () => {
    setSessionToDelete(null);
  };

  const confirmDeleteSession = () => {
    if (sessionToDelete === null) return;
    setSavedSessions(prevSessions => {
        const updatedSessions = prevSessions.filter(s => s.id !== sessionToDelete);
        localStorage.setItem('savedSessions', JSON.stringify(updatedSessions));
        return updatedSessions;
    });
    setSessionToDelete(null);
  };

  const loadSavedSession = (session: SavedSession) => {
      setJobRole(session.jobRole);
      setQuestions(session.questions);
      setJobDescription('');
      setQuestionError(null);
      setCurrentView(AppView.InterviewPrep);
  }

  const renderInterviewPrepContent = () => {
    if (isGeneratingQuestions) {
      return <LoadingSpinner message="Crafting your personalized interview questions..." />;
    }

    if (questionError) {
      return (
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-lg">
          <h3 className="text-xl font-semibold text-red-800 dark:text-red-100">An Error Occurred</h3>
          <p className="mt-2 text-red-600 dark:text-red-200">{questionError}</p>
        </div>
      );
    }

    if (questions) {
      return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 text-center sm:flex-row sm:justify-between sm:items-center mb-6">
                <h2 className="text-3xl font-bold text-base-content dark:text-dark-content">Your Generated Questions</h2>
                <button
                    onClick={handleSaveSession}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-primary dark:border-dark-primary text-primary dark:text-dark-primary font-medium rounded-md shadow-sm hover:bg-primary/10 dark:hover:bg-dark-primary/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary transition duration-150 ease-in-out"
                >
                    <BookmarkIcon className="w-5 h-5"/>
                    Save Session
                </button>
            </div>
            {questions.map((q, index) => (
                <QuestionCard key={index} item={q} index={index} />
            ))}
        </div>
      );
    }
    
    return (
        <div className="text-center p-8 bg-base-100 dark:bg-dark-base-100 border-2 border-dashed border-base-300 dark:border-dark-base-300 rounded-lg">
            <BriefcaseIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-xl font-semibold text-base-content dark:text-dark-content">Ready to Ace Your Interview?</h3>
            <p className="mt-1 text-base text-gray-500 dark:text-gray-400">
                Enter a job role and description to get started.
            </p>
        </div>
    );
  };

  const renderProblemSolverContent = () => {
    if (isSolving) {
        return <LoadingSpinner message="Analyzing the problem and generating a solution..." />;
    }

    if (solverError) {
        return (
            <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-lg">
            <h3 className="text-xl font-semibold text-red-800 dark:text-red-100">An Error Occurred</h3>
            <p className="mt-2 text-red-600 dark:text-red-200">{solverError}</p>
            </div>
        );
    }
    
    if (solution) {
        return (
            <div className="space-y-8">
                <h2 className="text-3xl font-bold text-center text-base-content dark:text-dark-content">Problem Solution</h2>
                
                {/* Explanation Card */}
                <div className="bg-base-100 dark:bg-dark-base-100 p-6 rounded-lg shadow-lg border border-base-300 dark:border-dark-base-300">
                    <div className="flex items-center gap-3 mb-4">
                        <LightbulbIcon className="w-6 h-6 text-yellow-500" />
                        <h3 className="text-2xl font-semibold text-base-content dark:text-dark-content">Explanation</h3>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line leading-relaxed prose dark:prose-invert max-w-none">{solution.explanation}</p>
                </div>

                {/* Code Card */}
                <div className="bg-base-100 dark:bg-dark-base-100 p-6 rounded-lg shadow-lg border border-base-300 dark:border-dark-base-300">
                    <div className="flex items-center gap-3 mb-4">
                        <CodeIcon className="w-6 h-6 text-primary dark:text-dark-primary" />
                        <h3 className="text-2xl font-semibold text-base-content dark:text-dark-content">Code</h3>
                    </div>
                    <CodeBlock code={solution.code} language={solutionLanguage} />
                </div>
            </div>
        );
    }

    return (
        <div className="text-center p-8 bg-base-100 dark:bg-dark-base-100 border-2 border-dashed border-base-300 dark:border-dark-base-300 rounded-lg">
            <CodeIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-xl font-semibold text-base-content dark:text-dark-content">Have a Technical Challenge?</h3>
            <p className="mt-1 text-base text-gray-500 dark:text-gray-400">
                Describe a problem and let AI provide a solution.
            </p>
        </div>
    );
  }
  
  const SavedSessionCard: React.FC<{ session: SavedSession, onLoad: (s: SavedSession) => void, onDelete: (id: number) => void }> = ({ session, onLoad, onDelete }) => {
    const categoryCounts = useMemo(() => {
        return session.questions.reduce((acc, q) => {
            acc[q.category] = (acc[q.category] || 0) + 1;
            return acc;
        }, {} as Record<QuestionCategory, number>);
    }, [session.questions]);

    return (
        <article className="bg-base-100 dark:bg-dark-base-100 p-5 rounded-lg shadow-md border border-base-300 dark:border-dark-base-300 space-y-4">
            <header>
                <h3 className="font-bold text-xl text-primary dark:text-dark-primary">{session.jobRole}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Saved on {session.createdAt}</p>
            </header>
            <div className="flex flex-wrap gap-2">
                {Object.entries(categoryCounts).map(([category, count]) => (
                    <span key={category} className={`px-2 py-1 text-xs font-semibold rounded-full bg-base-200 dark:bg-dark-base-300 text-base-content dark:text-dark-content`}>
                        {count} {category}
                    </span>
                ))}
            </div>
            <footer className="flex justify-end gap-3 pt-2">
                <button 
                    onClick={() => onDelete(session.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                >
                    <TrashIcon className="w-4 h-4" />
                    Delete
                </button>
                <button 
                    onClick={() => onLoad(session)}
                    className="inline-flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md text-white bg-primary dark:bg-dark-primary hover:bg-primary-focus dark:hover:bg-dark-primary-focus focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary transition-colors"
                >
                    Load Session
                </button>
            </footer>
        </article>
    );
  };

  const renderSavedSessions = () => {
      if (savedSessions.length === 0) {
          return (
             <div className="text-center p-8 bg-base-100 dark:bg-dark-base-100 border-2 border-dashed border-base-300 dark:border-dark-base-300 rounded-lg">
                <BookmarkIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-xl font-semibold text-base-content dark:text-dark-content">No Saved Sessions</h3>
                <p className="mt-1 text-base text-gray-500 dark:text-gray-400">
                    Your saved interview prep sessions will appear here.
                </p>
            </div>
          )
      }

      return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center text-base-content dark:text-dark-content mb-6">My Saved Sessions</h2>
            <div className="space-y-4">
                {[...savedSessions].sort((a, b) => b.id - a.id).map(session => (
                    <SavedSessionCard 
                        key={session.id} 
                        session={session} 
                        onLoad={loadSavedSession} 
                        onDelete={handleDeleteRequest} 
                    />
                ))}
            </div>
        </div>
      )
  }

  const TabButton: React.FC<{
      view: AppView;
      label: string;
      Icon: React.FC<{className?: string}>
    }> = ({ view, label, Icon }) => {
    const isActive = currentView === view;
    return (
        <button
            onClick={() => setCurrentView(view)}
            className={`flex-1 flex items-center justify-center gap-2 p-3 font-semibold rounded-t-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-dark-primary ${
                isActive
                ? 'bg-base-100 dark:bg-dark-base-100 text-primary dark:text-dark-primary'
                : 'text-gray-500 dark:text-gray-400 hover:bg-base-300/50 dark:hover:bg-dark-base-300/50'
            }`}
        >
            <Icon className="w-5 h-5"/>
            <span className="hidden sm:inline">{label}</span>
        </button>
    )
  }

  const renderCurrentView = () => {
    switch(currentView) {
        case AppView.InterviewPrep:
            return (
                <>
                <div className="bg-base-100 dark:bg-dark-base-100 p-6 sm:p-8 rounded-b-lg shadow-lg mb-8">
                    <JobInputForm
                        jobRole={jobRole}
                        setJobRole={setJobRole}
                        jobDescription={jobDescription}
                        setJobDescription={setJobDescription}
                        onSubmit={handleGenerateQuestions}
                        isLoading={isGeneratingQuestions}
                    />
                </div>
                <div className="mt-10">{renderInterviewPrepContent()}</div>
                </>
            );
        case AppView.ProblemSolver:
             return (
                <>
                <div className="bg-base-100 dark:bg-dark-base-100 p-6 sm:p-8 rounded-b-lg shadow-lg mb-8">
                    <ProblemSolverForm 
                        onSubmit={handleSolveProblem}
                        isLoading={isSolving}
                    />
                </div>
                <div className="mt-10">{renderProblemSolverContent()}</div>
                </>
             );
        case AppView.SavedSessions:
            return <div className="mt-10">{renderSavedSessions()}</div>
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-base-200 dark:bg-dark-base-200 text-base-content dark:text-dark-content font-sans">
      <Header theme={theme} setTheme={setTheme} />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          
          <div className="flex border-b border-base-300 dark:border-dark-base-300">
             <TabButton view={AppView.InterviewPrep} label="Interview Prep" Icon={BriefcaseIcon} />
             <TabButton view={AppView.ProblemSolver} label="Problem Solver" Icon={CodeIcon} />
             <TabButton view={AppView.SavedSessions} label="My Saved Sessions" Icon={BookmarkIcon} />
          </div>
          
          {renderCurrentView()}

        </div>
      </main>
      <Footer />
      <ConfirmationModal
        isOpen={sessionToDelete !== null}
        onClose={handleCloseModal}
        onConfirm={confirmDeleteSession}
        title="Delete Session"
        message="Are you sure you want to delete this session? This action cannot be undone."
      />
    </div>
  );
};

export default App;
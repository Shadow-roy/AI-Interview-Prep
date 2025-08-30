import React, { useState } from 'react';
import { InterviewQuestion, QuestionCategory } from '../types';
import { ChevronDownIcon, ThumbsUpIcon, ThumbsDownIcon } from './Icons';

interface QuestionCardProps {
  item: InterviewQuestion;
  index: number;
}

const categoryColorMap: { [key in QuestionCategory]: string } = {
  [QuestionCategory.HR]: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
  [QuestionCategory.Technical]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  [QuestionCategory.Behavioral]: 'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
};

const QuestionCard: React.FC<QuestionCardProps> = ({ item, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  return (
    <div className="border border-base-300 dark:border-dark-base-300 bg-base-100 dark:bg-dark-base-100 rounded-lg shadow-sm transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 flex justify-between items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-dark-primary"
      >
        <div className="flex items-center pr-4">
            <span className="text-primary dark:text-dark-primary font-bold mr-3">{index + 1}.</span>
            <span className="font-semibold text-base-content dark:text-dark-content">{item.question}</span>
        </div>
        <div className="flex items-center flex-shrink-0">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${categoryColorMap[item.category] || 'bg-gray-200 text-gray-800'}`}>
                {item.category}
            </span>
            <ChevronDownIcon className={`w-5 h-5 ml-4 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-screen' : 'max-h-0'}`}>
        <div className="p-4 border-t border-base-200 dark:border-dark-base-300">
          <h4 className="font-semibold text-base-content dark:text-dark-content mb-2">Suggested Answer:</h4>
          <div className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-dark-content/80 whitespace-pre-line">
            {item.suggestedAnswer}
          </div>
          
          <div className="mt-4 pt-4 border-t border-base-200 dark:border-dark-base-300/50">
            {!feedbackGiven ? (
              <div className="flex items-center gap-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Rate Answer:</p>
                <button 
                  onClick={() => setFeedbackGiven(true)}
                  className="p-1.5 rounded-full text-gray-500 hover:bg-green-100 hover:text-green-600 dark:hover:bg-green-900/50 dark:hover:text-green-300 transition-colors"
                  aria-label="Good answer"
                >
                  <ThumbsUpIcon className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setFeedbackGiven(true)}
                  className="p-1.5 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400 transition-colors"
                  aria-label="Bad answer"
                >
                  <ThumbsDownIcon className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <p className="text-sm font-semibold text-green-600 dark:text-green-400">Thanks for your feedback!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
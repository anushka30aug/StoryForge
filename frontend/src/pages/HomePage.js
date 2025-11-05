import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/api';
import StoryCard from '../components/StoryCard';

export default function HomePage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await api.get('/stories');
      setStories(response.data);
    } catch (error) {
      toast.error('Failed to load stories');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 content-with-mobile-nav" data-testid="home-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 text-gray-800" data-testid="home-title">
            Discover Stories
          </h1>
          <p className="text-base sm:text-lg text-gray-600" data-testid="home-subtitle">
            Explore creative tales from writers around the world
          </p>
        </div>

        {stories.length === 0 ? (
          <div className="text-center py-16" data-testid="no-stories-message">
            <p className="text-gray-500 text-lg">No stories yet. Be the first to create one!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-6 fade-in" data-testid="stories-grid">
            {stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
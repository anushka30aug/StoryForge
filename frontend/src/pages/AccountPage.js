import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Heart, Eye, MessageCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/api';

export default function AccountPage() {
  const [profile, setProfile] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchUserStories();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/me');
      setProfile(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
    }
  };

  const fetchUserStories = async () => {
    try {
      const response = await api.get('/users/me/stories');
      setStories(response.data);
    } catch (error) {
      toast.error('Failed to load your stories');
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
    <div className="min-h-screen bg-gray-50 content-with-mobile-nav" data-testid="account-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Profile Section */}
        <Card className="fade-in border-0 shadow-sm" data-testid="profile-card">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <Avatar className="w-20 h-20 sm:w-24 sm:h-24" data-testid="profile-avatar">
                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-2xl sm:text-3xl font-medium">
                  {profile?.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold mb-1 text-gray-800" data-testid="profile-username">{profile?.username}</h1>
                <p className="text-gray-600 mb-6" data-testid="profile-email">{profile?.email}</p>
                
                <div className="grid grid-cols-3 gap-3 sm:gap-6">
                  <div className="text-center p-3 sm:p-4 bg-rose-50 rounded-xl" data-testid="total-likes">
                    <Heart className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-2 text-rose-500" />
                    <p className="text-xl sm:text-2xl font-bold text-rose-600">{profile?.total_likes || 0}</p>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Likes</p>
                  </div>
                  <div className="text-center p-3 sm:p-4 bg-emerald-50 rounded-xl" data-testid="total-views">
                    <Eye className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-2 text-emerald-600" />
                    <p className="text-xl sm:text-2xl font-bold text-emerald-600">{profile?.total_views || 0}</p>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Views</p>
                  </div>
                  <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-xl" data-testid="total-comments">
                    <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-2 text-blue-600" />
                    <p className="text-xl sm:text-2xl font-bold text-blue-600">{profile?.total_comments || 0}</p>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">Comments</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Stories Section */}
        <div className="fade-in">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 text-gray-800" data-testid="user-stories-title">Your Stories</h2>
          {stories.length === 0 ? (
            <Card className="border-0 shadow-sm" data-testid="no-stories-message">
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">You haven't published any stories yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4" data-testid="user-stories-list">
              {stories.map((story) => (
                <Link key={story.id} to={`/story/${story.id}`} data-testid={`user-story-${story.id}`}>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow border-0 shadow-sm">
                    <CardHeader className="pb-3">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-800" data-testid={`story-topic-${story.id}`}>{story.topic}</h3>
                      <p className="text-xs sm:text-sm text-gray-500" data-testid={`story-date-${story.id}`}>
                        {new Date(story.created_at).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div className="flex items-center space-x-1.5" data-testid={`story-likes-${story.id}`}>
                          <Heart className="w-4 h-4 text-rose-500" />
                          <span className="font-medium">{story.likes_count}</span>
                        </div>
                        <div className="flex items-center space-x-1.5" data-testid={`story-comments-${story.id}`}>
                          <MessageCircle className="w-4 h-4 text-blue-500" />
                          <span className="font-medium">{story.comments_count}</span>
                        </div>
                        <div className="flex items-center space-x-1.5" data-testid={`story-views-${story.id}`}>
                          <Eye className="w-4 h-4 text-emerald-500" />
                          <span className="font-medium">{story.views_count}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
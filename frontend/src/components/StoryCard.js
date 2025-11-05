import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardContent, CardFooter } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Heart, MessageCircle, Eye } from 'lucide-react';

export default function StoryCard({ story }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getPreview = (content) => {
    return content.length > 150 ? content.substring(0, 150) + '...' : content;
  };

  return (
    <Link to={`/story/${story.id}`} data-testid={`story-card-${story.id}`}>
      <Card className="story-card cursor-pointer hover:shadow-lg border-0 shadow-sm">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex items-center space-x-3">
            <Avatar data-testid="story-author-avatar" className="w-10 h-10">
              <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white font-medium">
                {story.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm text-gray-800" data-testid="story-author-name">{story.username}</p>
              <p className="text-xs text-gray-500" data-testid="story-date">{formatDate(story.created_at)}</p>
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 leading-tight" data-testid="story-topic">{story.topic}</h3>
        </CardHeader>
        <CardContent className="pb-3">
          <p className="text-gray-600 text-sm leading-relaxed" data-testid="story-preview">
            {getPreview(story.content)}
          </p>
        </CardContent>
        <CardFooter className="flex items-center space-x-6 text-sm text-gray-500 pt-3 border-t">
          <div className="flex items-center space-x-1.5" data-testid="story-likes-count">
            <Heart className="w-4 h-4 text-rose-500" />
            <span className="font-medium">{story.likes_count}</span>
          </div>
          <div className="flex items-center space-x-1.5" data-testid="story-comments-count">
            <MessageCircle className="w-4 h-4 text-blue-500" />
            <span className="font-medium">{story.comments_count}</span>
          </div>
          <div className="flex items-center space-x-1.5" data-testid="story-views-count">
            <Eye className="w-4 h-4 text-emerald-500" />
            <span className="font-medium">{story.views_count}</span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
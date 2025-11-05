import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardContent } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { Sparkles, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/api';

export default function CreatePage() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [content, setContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const generateTopic = async () => {
    setGenerating(true);
    try {
      const response = await api.post('/topics/generate');
      setTopics([...topics, response.data.topic]);
      toast.success('Topic generated!');
    } catch (error) {
      toast.error('Failed to generate topic');
    } finally {
      setGenerating(false);
    }
  };

  const selectTopic = (topic) => {
    setSelectedTopic(topic);
    setContent('');
  };

  const publishStory = async () => {
    if (!content.trim()) {
      toast.error('Please write your story');
      return;
    }

    setPublishing(true);
    try {
      await api.post('/stories', {
        topic: selectedTopic,
        content: content.trim(),
      });
      toast.success('Story published!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to publish story');
    } finally {
      setPublishing(false);
    }
  };

  const clearTopics = () => {
    setTopics([]);
    setSelectedTopic(null);
    setContent('');
  };

  return (
    <div className="min-h-screen bg-gray-50 content-with-mobile-nav" data-testid="create-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 text-gray-800" data-testid="create-title">
            Create Your Story
          </h1>
          <p className="text-base sm:text-lg text-gray-600" data-testid="create-subtitle">
            Generate a topic and bring your imagination to life
          </p>
        </div>

        {!selectedTopic ? (
          <div className="space-y-6 fade-in">
            <Card className="border-0 shadow-sm" data-testid="topic-generator-card">
              <CardHeader>
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">Generate Story Topics</h2>
                <p className="text-gray-600 text-sm sm:text-base">Click the button to get AI-generated story prompts</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={generateTopic}
                    disabled={generating}
                    className="btn-hover bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white h-12 shadow-md flex-1 sm:flex-none"
                    data-testid="generate-topic-button"
                  >
                    {generating ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Generate Topic
                  </Button>
                  {topics.length > 0 && (
                    <Button
                      variant="outline"
                      onClick={clearTopics}
                      className="h-12"
                      data-testid="clear-topics-button"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All
                    </Button>
                  )}
                </div>

                {topics.length > 0 && (
                  <div className="space-y-3 pt-4" data-testid="topics-list">
                    <h3 className="font-semibold text-base sm:text-lg text-gray-800">Generated Topics</h3>
                    {topics.map((topic, index) => (
                      <Card
                        key={index}
                        className="cursor-pointer hover:shadow-md transition-shadow border-0 shadow-sm"
                        onClick={() => selectTopic(topic)}
                        data-testid={`topic-item-${index}`}
                      >
                        <CardContent className="pt-6">
                          <p className="text-gray-700">{topic}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6 fade-in">
            <Card className="border-0 shadow-sm" data-testid="story-editor-card">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                  <div className="flex-1">
                    <h2 className="text-xl sm:text-2xl font-semibold mb-2 text-gray-800" data-testid="selected-topic">{selectedTopic}</h2>
                    <p className="text-gray-600 text-sm sm:text-base">Write your story based on this topic</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setSelectedTopic(null)}
                    className="w-full sm:w-auto h-12"
                    data-testid="back-to-topics-button"
                  >
                    Back to Topics
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Once upon a time..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[300px] sm:min-h-[400px] text-base leading-relaxed"
                  data-testid="story-content-textarea"
                />
                <div className="flex flex-col sm:flex-row justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setContent('');
                      setSelectedTopic(null);
                    }}
                    className="w-full sm:w-auto h-12"
                    data-testid="cancel-button"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={publishStory}
                    disabled={publishing || !content.trim()}
                    className="btn-hover bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white w-full sm:w-auto h-12 shadow-md"
                    data-testid="publish-story-button"
                  >
                    {publishing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Publish Story
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
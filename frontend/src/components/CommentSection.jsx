import React, { useState, useEffect, useCallback } from 'react';
import { commentService } from '../services/commentService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import { Send, Edit2, Trash2, Check, X, MessageSquare } from 'lucide-react';
import UserAvatar from './UserAvatar';
import LoadingSpinner from './LoadingSpinner';

export const CommentSection = ({ taskId, projectOwnerId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const { user } = useAuth();
  const toast = useToast();
  const { socket } = useSocket();

  const fetchComments = useCallback(async () => {
    if (!taskId) return;
    try {
      const response = await commentService.getTaskComments(taskId);
      if (response.success) {
        setComments(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // Real-time socket listeners for comments
  useEffect(() => {
    if (!socket) return;

    const handleCommentAdded = (data) => {
      if (data.taskId === taskId) {
        setComments((prev) => {
          if (prev.some((c) => c._id === data.comment._id)) return prev;
          return [...prev, data.comment];
        });
      }
    };

    const handleCommentUpdated = (data) => {
      if (data.taskId === taskId) {
        setComments((prev) =>
          prev.map((c) => (c._id === data.comment._id ? data.comment : c))
        );
      }
    };

    const handleCommentDeleted = (data) => {
      if (data.taskId === taskId) {
        setComments((prev) => prev.filter((c) => c._id !== data.commentId));
      }
    };

    socket.on('commentAdded', handleCommentAdded);
    socket.on('commentUpdated', handleCommentUpdated);
    socket.on('commentDeleted', handleCommentDeleted);

    return () => {
      socket.off('commentAdded', handleCommentAdded);
      socket.off('commentUpdated', handleCommentUpdated);
      socket.off('commentDeleted', handleCommentDeleted);
    };
  }, [socket, taskId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await commentService.addComment(taskId, newComment.trim());
      if (response.success) {
        setNewComment('');
        setComments((prev) => [...prev, response.data]);
        toast.success('Comment added');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to post comment');
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editText.trim()) return;
    try {
      const response = await commentService.updateComment(commentId, editText.trim());
      if (response.success) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? response.data : c))
        );
        setEditingId(null);
        toast.success('Comment updated');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const response = await commentService.deleteComment(commentId);
      if (response.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        toast.success('Comment deleted');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-100 pb-2 border-b border-gray-100 dark:border-gray-800">
        <MessageSquare className="w-4 h-4 text-indigo-500" />
        <span>Comments ({comments.length})</span>
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleAddComment} className="flex items-start gap-3">
        <UserAvatar user={user} size="sm" />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-xs text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </div>
      </form>

      {/* Comments List */}
      {loading ? (
        <LoadingSpinner size="sm" text="Loading comments..." />
      ) : comments.length === 0 ? (
        <p className="text-xs text-gray-400 italic text-center py-4">
          No comments yet. Start the conversation!
        </p>
      ) : (
        <div className="space-y-3 pt-2">
          {comments.map((comment) => {
            const isAuthor = comment.user?._id === user?._id;
            const isOwner = projectOwnerId === user?._id;
            const canDelete = isAuthor || isOwner;

            return (
              <div
                key={comment._id}
                className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/80 group"
              >
                <UserAvatar user={comment.user} size="sm" />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                      {comment.user?.name || 'User'}
                    </span>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {new Date(comment.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {editingId === comment._id ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="flex-1 px-2.5 py-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs text-gray-900 dark:text-gray-100 focus:outline-none"
                      />
                      <button
                        onClick={() => handleUpdateComment(comment._id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                      {comment.text}
                    </p>
                  )}
                </div>

                {/* Edit / Delete actions */}
                {!editingId && (isAuthor || canDelete) && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAuthor && (
                      <button
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditText(comment.text);
                        }}
                        className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded"
                        title="Edit comment"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="p-1 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                        title="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommentSection;

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import type { Agent, AgentFormData } from '@/lib/types/property';
import { useAuthContext } from '@/app/components/auth/AuthProvider';

export default function AgentsPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/');
    }
  }, [authLoading, isAdmin, router]);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch('/api/agents');
        if (response.ok) {
          const data = await response.json();
          setAgents(data);
        }
      } catch (error) {
        console.error('Failed to fetch agents:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchAgents();
    }
  }, [isAdmin]);

  const handleSave = async (formData: AgentFormData) => {
    setError(null);
    try {
      const url = editingAgent ? `/api/agents/${editingAgent.id}` : '/api/agents';
      const method = editingAgent ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save agent');
      }

      const savedAgent = await response.json();

      if (editingAgent) {
        setAgents((prev) => prev.map((a) => (a.id === savedAgent.id ? savedAgent : a)));
      } else {
        setAgents((prev) => [...prev, savedAgent]);
      }

      setShowForm(false);
      setEditingAgent(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save agent');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;

    try {
      const response = await fetch(`/api/agents/${deleteConfirmId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete agent');
      }

      setAgents((prev) => prev.filter((a) => a.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete agent');
      setDeleteConfirmId(null);
    }
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:p-[30px]" style={{ backgroundColor: '#141614' }}>
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="px-5 lg:px-0 mb-8">
          <div className="flex items-center gap-2 text-sm mb-4">
            <Link
              href="/admin/real-estate"
              className="text-[#9CA3AF] hover:text-[#A2FE00] transition-colors"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Manage Properties
            </Link>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span
              className="text-[#D1D5DB]"
              style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
            >
              Agents
            </span>
          </div>
          <div className="flex items-center justify-between">
            <h1
              className="text-white text-2xl lg:text-3xl"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
              }}
            >
              Manage Agents
            </h1>
            <button
              onClick={() => {
                setEditingAgent(null);
                setShowForm(true);
              }}
              className="px-4 py-2.5 rounded-lg text-sm flex items-center gap-2"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                color: '#090B09',
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 500,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add Agent
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="px-5 lg:px-0 mb-6">
            <div
              className="p-4 rounded-lg text-red-400"
              style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}
            >
              {error}
              <button
                onClick={() => setError(null)}
                className="ml-2 text-red-300 hover:text-red-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Agents List */}
        <div className="px-5 lg:px-0">
          {loading ? (
            <div className="text-center py-12">
              <div className="text-[#9CA3AF]">Loading agents...</div>
            </div>
          ) : agents.length === 0 ? (
            <div
              className="text-center py-16 rounded-[12px]"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <svg
                className="mx-auto mb-4"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#595959"
                strokeWidth="1.5"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <p
                className="text-[#9CA3AF] text-lg mb-4"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                No agents yet
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
                  color: '#090B09',
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add First Agent
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {agents.map((agent) => (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-[12px] flex items-start gap-4"
                  style={{
                    background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {agent.image_url ? (
                    <img
                      src={agent.image_url}
                      alt={agent.name}
                      className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                      style={{ border: '2px solid #A2FE00' }}
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-semibold flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, rgba(0, 139, 1, 0.3) 0%, rgba(162, 254, 0, 0.1) 100%)',
                        border: '2px solid #A2FE00',
                        color: '#A2FE00',
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      }}
                    >
                      {agent.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-white text-lg font-medium mb-1"
                      style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                    >
                      {agent.name}
                    </h3>
                    <div className="flex flex-col gap-1">
                      <a
                        href={`mailto:${agent.email}`}
                        className="text-[#9CA3AF] text-sm hover:text-[#A2FE00] transition-colors"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                      >
                        {agent.email}
                      </a>
                      <a
                        href={`tel:${agent.phone}`}
                        className="text-[#9CA3AF] text-sm hover:text-[#A2FE00] transition-colors"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                      >
                        {agent.phone}
                      </a>
                    </div>
                    {agent.bio && (
                      <p
                        className="text-[#9CA3AF] text-sm mt-2 line-clamp-2"
                        style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                      >
                        {agent.bio}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingAgent(agent);
                        setShowForm(true);
                      }}
                      className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#9CA3AF] hover:text-white"
                      title="Edit"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(agent.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-[#9CA3AF] hover:text-red-500"
                      title="Delete"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Agent Form Modal */}
      <AnimatePresence>
        {showForm && (
          <AgentFormModal
            agent={editingAgent}
            onSave={handleSave}
            onClose={() => {
              setShowForm(false);
              setEditingAgent(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-sm w-full p-6 rounded-[12px]"
              style={{
                background: 'linear-gradient(145deg, rgba(40, 42, 40, 0.98) 0%, rgba(30, 32, 30, 0.98) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h3
                className="text-white text-lg mb-2"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 600,
                }}
              >
                Delete Agent
              </h3>
              <p
                className="text-[#9CA3AF] mb-6"
                style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
              >
                Are you sure you want to delete this agent? Properties assigned to this agent will need to be reassigned.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-2.5 rounded-lg text-[#D1D5DB] hover:bg-white/5 transition-colors"
                  style={{
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors"
                  style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface AgentFormModalProps {
  agent: Agent | null;
  onSave: (formData: AgentFormData) => Promise<void>;
  onClose: () => void;
}

function AgentFormModal({ agent, onSave, onClose }: AgentFormModalProps) {
  const [formData, setFormData] = useState<AgentFormData>({
    name: agent?.name || '',
    phone: agent?.phone || '',
    email: agent?.email || '',
    image_url: agent?.image_url || '',
    bio: agent?.bio || '',
    facebook_url: agent?.facebook_url || '',
    twitter_url: agent?.twitter_url || '',
    instagram_url: agent?.instagram_url || '',
    telegram_url: agent?.telegram_url || '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone || !formData.email) return;
    setSubmitting(true);
    await onSave(formData);
    setSubmitting(false);
  };

  const inputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#F3F4F6',
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
  };

  const labelStyle = {
    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
    fontWeight: 500,
    color: '#D1D5DB',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="max-w-md w-full p-6 rounded-[12px] max-h-[90vh] overflow-y-auto"
        style={{
          background: 'linear-gradient(145deg, rgba(40, 42, 40, 0.98) 0%, rgba(30, 32, 30, 0.98) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          className="text-white text-xl mb-6"
          style={{
            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            fontWeight: 600,
          }}
        >
          {agent ? 'Edit Agent' : 'Add Agent'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Full name"
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Phone *
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+63 917 123 4567"
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="agent@example.com"
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Profile Image URL
            </label>
            <input
              type="url"
              value={formData.image_url || ''}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="https://..."
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={labelStyle}>
              Bio
            </label>
            <textarea
              value={formData.bio || ''}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Short bio..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 resize-none"
              style={inputStyle}
            />
          </div>

          {/* Social Media Links */}
          <div className="pt-4 border-t border-[#212922]">
            <p className="text-sm text-[#9CA3AF] mb-3" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
              Social Media (optional)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Facebook
                </label>
                <input
                  type="url"
                  value={formData.facebook_url || ''}
                  onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                  placeholder="https://facebook.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  X (Twitter)
                </label>
                <input
                  type="url"
                  value={formData.twitter_url || ''}
                  onChange={(e) => setFormData({ ...formData, twitter_url: e.target.value })}
                  placeholder="https://x.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Instagram
                </label>
                <input
                  type="url"
                  value={formData.instagram_url || ''}
                  onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="block text-xs mb-1.5 text-[#9CA3AF]" style={{ fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif' }}>
                  Telegram
                </label>
                <input
                  type="url"
                  value={formData.telegram_url || ''}
                  onChange={(e) => setFormData({ ...formData, telegram_url: e.target.value })}
                  placeholder="https://t.me/..."
                  className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-[#A2FE00]/50 text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg text-[#D1D5DB] hover:bg-white/5 transition-colors"
            style={{
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.phone || !formData.email || submitting}
            className="flex-1 py-2.5 rounded-lg disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)',
              color: '#090B09',
              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
              fontWeight: 500,
            }}
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

import { useState, useEffect } from 'react';
import { Key, Plus, Copy, CheckCircle, Trash2, Eye, EyeOff, Loader2, Folder, Code } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Project {
  id: string;
  project_id: string;
  project_name: string;
  description: string;
  created_at: string;
}

interface ApiKey {
  id: string;
  key_prefix: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
  revoked: boolean;
}

interface ProjectManagerProps {
  merchantId: string;
}

export default function ProjectManager({ merchantId }: ProjectManagerProps) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewKey, setShowNewKey] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadProjects();
  }, [merchantId]);

  useEffect(() => {
    if (selectedProject) {
      loadApiKeys(selectedProject.id);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('merchant_id', merchantId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProjects(data || []);
      if (data && data.length > 0 && !selectedProject) {
        setSelectedProject(data[0]);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadApiKeys = async (projectId: string) => {
    try {
      const { data, error } = await supabase
        .from('api_keys')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApiKeys(data || []);
    } catch (error) {
      console.error('Error loading API keys:', error);
    }
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const projectId = `proj_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;

      const { data, error } = await supabase
        .from('projects')
        .insert([
          {
            merchant_id: merchantId,
            project_id: projectId,
            project_name: newProject.name,
            description: newProject.description || null,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setProjects([data, ...projects]);
      setSelectedProject(data);
      setNewProject({ name: '', description: '' });
      setShowNewProject(false);
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setCreating(false);
    }
  };

  const createApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setCreating(true);

    try {
      const fullKey = `sk_live_${crypto.randomUUID().replace(/-/g, '')}`;
      const keyHash = await hashKey(fullKey);
      const keyPrefix = fullKey.slice(0, 12);

      const { data, error } = await supabase
        .from('api_keys')
        .insert([
          {
            project_id: selectedProject.id,
            key_hash: keyHash,
            key_prefix: keyPrefix,
            name: newKeyName,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setApiKeys([data, ...apiKeys]);
      setGeneratedKey(fullKey);
      setNewKeyName('');
      setShowNewKey(false);
    } catch (error) {
      console.error('Error creating API key:', error);
    } finally {
      setCreating(false);
    }
  };

  const hashKey = async (key: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(key);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const revokeApiKey = async (keyId: string) => {
    try {
      const { error } = await supabase
        .from('api_keys')
        .update({ revoked: true })
        .eq('id', keyId);

      if (error) throw error;

      setApiKeys(apiKeys.map(key => key.id === keyId ? { ...key, revoked: true } : key));
    } catch (error) {
      console.error('Error revoking API key:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#72ae92]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">API Keys & Projects</h2>
          <p className="text-sm text-gray-600 mt-1">Manage your SDK authentication</p>
        </div>
        {!showNewProject && (
          <button
            onClick={() => setShowNewProject(true)}
            className="flex items-center gap-2 bg-[#72ae92] text-white px-4 py-2 rounded-xl hover:bg-[#5f9278] transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Project
          </button>
        )}
      </div>

      {showNewProject && (
        <div className="bg-white border-2 border-[#72ae92] rounded-2xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Create New Project</h3>
          <form onSubmit={createProject} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Project Name
              </label>
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="My E-commerce Store"
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description (Optional)
              </label>
              <input
                type="text"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Online store accepting crypto payments"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={creating}
                className="flex-1 bg-[#72ae92] text-white py-3 rounded-xl font-semibold hover:bg-[#5f9278] transition-colors disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Project'}
              </button>
              <button
                type="button"
                onClick={() => setShowNewProject(false)}
                className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {generatedKey && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1">API Key Created!</h3>
              <p className="text-sm text-gray-600">
                Copy this key now. You won't be able to see it again.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-green-200">
            <p className="text-xs text-gray-500 mb-2 font-semibold">API Key</p>
            <div className="flex items-center gap-3">
              <code className="flex-1 font-mono text-sm text-gray-900 break-all">{generatedKey}</code>
              <button
                onClick={() => copyToClipboard(generatedKey)}
                className="flex-shrink-0 bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                {copied ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => navigate(`/sdk-demo?apiKey=${generatedKey}`)}
              className="flex-1 bg-[#72ae92] text-white py-3 rounded-xl font-semibold hover:bg-[#5f9278] transition-colors flex items-center justify-center gap-2"
            >
              <Code className="w-5 h-5" />
              Integrate SDK
            </button>
            <button
              onClick={() => setGeneratedKey('')}
              className="flex-1 bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
            >
              I've Saved My Key
            </button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
          <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No projects yet</p>
          <p className="text-sm text-gray-400">Create your first project to get started</p>
        </div>
      ) : (
        <div className="grid gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Select Project</label>
            <div className="grid gap-3">
              {projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedProject?.id === project.id
                      ? 'border-[#72ae92] bg-[#72ae92]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-900">{project.project_name}</p>
                      {project.description && (
                        <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                      )}
                      <p className="text-xs text-gray-500 font-mono mt-2">{project.project_id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(project.project_id);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedProject && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">API Keys</h3>
                  <p className="text-sm text-gray-600">
                    for {selectedProject.project_name}
                  </p>
                </div>
                {!showNewKey && (
                  <button
                    onClick={() => setShowNewKey(true)}
                    className="flex items-center gap-2 bg-[#72ae92] text-white px-4 py-2 rounded-xl hover:bg-[#5f9278] transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    New Key
                  </button>
                )}
              </div>

              {showNewKey && (
                <form onSubmit={createApiKey} className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Key Name
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="Production API Key"
                      required
                      className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl focus:border-[#72ae92] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={creating}
                      className="bg-[#72ae92] text-white px-6 py-2 rounded-xl font-semibold hover:bg-[#5f9278] transition-colors disabled:opacity-50"
                    >
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewKey(false)}
                      className="px-6 py-2 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {apiKeys.length === 0 ? (
                <div className="text-center py-8">
                  <Key className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">No API keys yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className={`p-4 rounded-xl border-2 ${
                        key.revoked
                          ? 'border-red-200 bg-red-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-gray-900">{key.name}</p>
                            {key.revoked && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                                Revoked
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-mono text-gray-600">{key.key_prefix}••••••••••••••••••••</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Created {new Date(key.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {!key.revoked && (
                            <>
                              <button
                                onClick={() => navigate(`/sdk-demo?apiKey=${key.key_prefix}`)}
                                className="p-2 text-[#72ae92] hover:bg-[#72ae92]/10 rounded-lg transition-colors"
                                title="View SDK integration"
                              >
                                <Code className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => revokeApiKey(key.id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Revoke key"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

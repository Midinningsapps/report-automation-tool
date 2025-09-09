import React, { useState, useEffect } from 'react';
import { Plus, X, Calendar, User, Instagram, Facebook, Globe, Youtube, CheckCircle, Building2 } from 'lucide-react';
import { CustomDropdown } from './components/CustomDropdown';

interface Client {
  id: string;
  name: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    googleBusiness?: string;
    youtube?: string;
  };
}

interface FormData {
  clientId: string;
  startDate: string;
  endDate: string;
}

function App() {
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('clients');
    return saved ? JSON.parse(saved) : [];
  });

  // ---- LIMIT: allow only 1 client ----
  const MAX_CLIENTS = 1;
  const canAddMoreClients = clients.length < MAX_CLIENTS;

  const [formData, setFormData] = useState<FormData>({
    clientId: '',
    startDate: '',
    endDate: ''
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [socialLinks, setSocialLinks] = useState({
    instagram: '',
    facebook: '',
    googleBusiness: '',
    youtube: ''
  });

  const handleGoogleBusinessOAuth = () => {
    const clientId = '700934784214-9t3gk8op3mp1b78onu6fmpel11nb0fsa.apps.googleusercontent.com';
    const redirectUri = encodeURIComponent('https://apps.midinnings.io/webhook/google-my-business');
    const scope = encodeURIComponent('https://www.googleapis.com/auth/business.manage');
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

    const width = 800;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const windowFeatures = `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`;

    const popup = window.open(authUrl, '_blank', windowFeatures);

    const interval = setInterval(() => {
      if (popup?.closed) {
        clearInterval(interval);

        // Save 1-hr lock in localStorage for GMB
        const lockUntil = Date.now() + 60 * 60 * 1000;
        localStorage.setItem(`lock_googleBusiness`, lockUntil.toString());

        // Mark GMB as connected visually
        setSocialLinks(prev => ({
          ...prev,
          googleBusiness: 'connected'
        }));
      }
    }, 500);
  };

  const handleOAuthLogin = (platform: 'facebook' | 'instagram') => {
    const clientId = '387325590080449';
    const redirectUri = encodeURIComponent('https://apps.midinnings.io/webhook/instagram-auth');
    const state = encodeURIComponent(`vivektheway_${platform}`);

    const scopes = {
      facebook: [
        'pages_show_list',
        'business_management',
        'pages_read_engagement',
        'pages_read_user_content',
        'pages_manage_posts',
        'instagram_basic',
        'instagram_manage_insights',
        'pages_manage_metadata',
        'read_insights'
      ],
      instagram: [
        'pages_show_list',
        'business_management',
        'pages_read_engagement',
        'pages_read_user_content',
        'pages_manage_posts',
        'instagram_basic',
        'instagram_manage_insights',
        'pages_manage_metadata',
        'read_insights'
      ]
    };

    const scope = encodeURIComponent(scopes[platform].join(','));
    const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&response_type=code&scope=${scope}&display=popup&configuration_id=767356355828792`;

    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const windowFeatures = `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`;

    const popup = window.open(authUrl, '_blank', windowFeatures);

    const interval = setInterval(() => {
      if (popup?.closed) {
        clearInterval(interval);

        // Save 1-hr lock in localStorage
        const lockUntil = Date.now() + 60 * 60 * 1000;
        localStorage.setItem(`lock_${platform}`, lockUntil.toString());

        // Set temporary "connected" UI
        setSocialLinks(prev => ({
          ...prev,
          [platform]: 'connected'
        }));
      }
    }, 500);
  };

  const handleYouTubeOAuth = () => {
    const clientId = '316054557110-llbr3c605u2nuqctpnnqd9g821q7652o.apps.googleusercontent.com';
    const redirectUri = encodeURIComponent('https://apps.midinnings.io/webhook/youtube-oauth-handler');
    const scope = encodeURIComponent([
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/yt-analytics.readonly'
    ].join(' '));

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const windowFeatures = `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`;

    const popup = window.open(authUrl, '_blank', windowFeatures);

    const interval = setInterval(() => {
      if (popup?.closed) {
        clearInterval(interval);
        const lockUntil = Date.now() + 60 * 60 * 1000;
        localStorage.setItem(`lock_youtube`, lockUntil.toString());

        setSocialLinks(prev => ({
          ...prev,
          youtube: 'connected'
        }));
      }
    }, 500);
  };

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSocialLinkChange = (platform: string, value: string) => {
    setSocialLinks(prev => ({ ...prev, [platform]: value }));
  };

  const addNewClient = async () => {
    // Guard if limit reached
    if (!canAddMoreClients) {
      alert(`Limit reached: only ${MAX_CLIENTS} client allowed. Delete the existing client to add a new one.`);
      return;
    }

    if (newClientName.trim()) {
      const id = Date.now().toString();

      const newClient: Client = {
        id,
        name: newClientName.trim(),
        socialLinks: {
          instagram: socialLinks.instagram || undefined,
          facebook: socialLinks.facebook || undefined,
          googleBusiness: socialLinks.googleBusiness || undefined,
          youtube: socialLinks.youtube || undefined
        }
      };

      // 👉 1. Save locally
      setClients(prev => [...prev, newClient]);
      setFormData(prev => ({ ...prev, clientId: newClient.id }));

      // 👉 2. Send to n8n
      try {
        await fetch('https://apps.midinnings.io/webhook/new-client-added-delete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            client_id: newClient.id,
            client_name: newClient.name,
            command: 'onboard',
            instagram_connected: newClient.socialLinks.instagram === 'connected' || !!newClient.socialLinks.instagram,
            facebook_connected: newClient.socialLinks.facebook === 'connected' || !!newClient.socialLinks.facebook,
            youtube_connected: newClient.socialLinks.youtube === 'connected' || !!newClient.socialLinks.youtube,
            gmb_connected: newClient.socialLinks.googleBusiness === 'connected' || !!newClient.socialLinks.googleBusiness
          })
        });
      } catch (err) {
        console.error('Error sending client to n8n:', err);
      }

      // 👉 3. Reset modal state
      setNewClientName('');
      setSocialLinks({
        instagram: '',
        facebook: '',
        googleBusiness: '',
        youtube: ''
      });
      setIsModalOpen(false);
    }
  };

  const N8N_WEBHOOK = 'https://apps.midinnings.io/webhook/generate-report';

  const postToN8N = (payload: unknown) => {
    const data = JSON.stringify(payload);

    // Prefer sendBeacon so the POST survives navigation
    if ('sendBeacon' in navigator) {
      const ok = navigator.sendBeacon(
        N8N_WEBHOOK,
        new Blob([data], { type: 'application/json' })
      );
      if (!ok) {
        // Fallback if beacon buffer is full
        fetch(N8N_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: data,
          keepalive: true, // let it try to finish during unload
        }).catch(() => { });
      }
    } else {
      // Older browsers
      fetch(N8N_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
        keepalive: true,
      }).catch(() => { });
    }
  };

  // REPLACE your existing handleSubmit with this:
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.startDate || !formData.endDate) {
      alert('Pick start and end dates');
      return;
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert('End date must be after start date');
      return;
    }

    setIsSubmitted(true);
    alert("Report generation started. You'll find client report files in Admin Google Drive → /Report Automation Tool/Generate Report");

    // If no client is selected OR 'all', send for all
    const selectedClients = clients.filter(
      c => !formData.clientId || formData.clientId === 'all' || c.id === formData.clientId
    );

    if (selectedClients.length === 0) {
      setIsSubmitted(false);
      alert('No client selected / no clients in the list.');
      return;
    }

    await Promise.all(selectedClients.map(async (client) => {
      const payload = {
        client_id: client.id,
        client_name: client.name,
        from_date: formData.startDate,
        to_date: formData.endDate,
        instagram_connected: !!client.socialLinks.instagram,
        facebook_connected: !!client.socialLinks.facebook,
        gmb_connected: !!client.socialLinks.googleBusiness,
        youtube_connected: !!client.socialLinks.youtube,
      };

      try {
        const res = await fetch(N8N_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          console.error('n8n error', res.status, text);
          alert(`Failed to trigger for ${client.name}: ${res.status}`);
        } else {
          console.log(`Triggered n8n for ${client.name}`);
        }
      } catch (err) {
        console.error('Network error to n8n:', err);
        alert(`Network error for ${client.name}. Check console.`);
      }
    }));

    // keep the button in success state; re-enable if you want:
    // setIsSubmitted(false);
  };

  const selectedClient = clients.find(client => client.id === formData.clientId);

  useEffect(() => {
    localStorage.setItem('clients', JSON.stringify(clients));
  }, [clients]);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-6">
            <Building2 className="text-white" size={32} />
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 mb-4">
            Midinnings - Report Automation Tool
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Fill out the details, your generated social media report will sent to the Admin Gmail Account.
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-1">
            <div className="bg-white rounded-3xl p-10">
              <form onSubmit={handleSubmit} className="space-y-10">
                {/* Client Selection Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <User className="text-indigo-600" size={20} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Client Selection</h2>
                  </div>

                  <CustomDropdown
                    clients={clients}
                    selectedClientId={formData.clientId}
                    onClientSelect={(clientId) => handleInputChange('clientId', clientId)}
                    onAddNewClient={() => {
                      if (!canAddMoreClients) return; // prevent opening if limit reached
                      setIsModalOpen(true);
                    }}
                    onClientDelete={async (clientId) => {
                      const clientToDelete = clients.find(c => c.id === clientId);
                      if (!clientToDelete) return;

                      const confirmDelete = window.confirm(`Are you sure you want to delete "${clientToDelete.name}"?`);
                      if (!confirmDelete) return;

                      // 1. Notify backend (n8n)
                      try {
                        await fetch('https://apps.midinnings.io/webhook/new-client-added-delete', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            client_id: clientToDelete.id,
                            client_name: clientToDelete.name,
                            command: 'delete'
                          })
                        });
                      } catch (err) {
                        console.error("Failed to notify backend about delete:", err);
                        alert("Failed to delete from backend.");
                      }

                      // 2. Remove client from frontend
                      setClients(prev => prev.filter(c => c.id !== clientId));
                      if (formData.clientId === clientId) {
                        setFormData(prev => ({ ...prev, clientId: '' }));
                      }
                    }}
                    addDisabled={!canAddMoreClients}
                  />
                </div>

                {/* Date Range Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <Calendar className="text-emerald-600" size={20} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Project Timeline</h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-slate-700 uppercase tracking-wide">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => handleInputChange('startDate', e.target.value)}
                        className="w-full p-5 border-2 border-slate-200 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all duration-300 text-slate-700 text-lg bg-slate-50 hover:bg-white"
                        required
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-slate-700 uppercase tracking-wide">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => handleInputChange('endDate', e.target.value)}
                        className="w-full p-5 border-2 border-slate-200 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all duration-300 text-slate-700 text-lg bg-slate-50 hover:bg-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Selected Client Preview */}
                {selectedClient && (
                  <div className="bg-gradient-to-r from-slate-50 to-indigo-50 rounded-2xl p-6 border border-slate-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Selected Client</h3>
                        <p className="text-2xl font-semibold text-indigo-600 mb-3">{selectedClient.name}</p>
                        {Object.keys(selectedClient.socialLinks).length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-600">Connected platforms:</span>
                            <div className="flex gap-2">
                              {selectedClient.socialLinks.instagram && (
                                <div className="w-6 h-6 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <Instagram size={12} className="text-white" />
                                </div>
                              )}
                              {selectedClient.socialLinks.facebook && (
                                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                                  <Facebook size={12} className="text-white" />
                                </div>
                              )}
                              {selectedClient.socialLinks.googleBusiness && (
                                <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                                  <Globe size={12} className="text-white" />
                                </div>
                              )}
                              {selectedClient.socialLinks.youtube && (
                                <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                                  <Youtube size={12} className="text-white" />
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={isSubmitted}
                    className={`w-full py-6 rounded-2xl font-bold text-xl transition-all duration-300 transform hover:scale-[1.02] shadow-xl hover:shadow-2xl ${isSubmitted
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
                      : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white'
                      }`}
                  >
                    {isSubmitted ? (
                      <span className="flex items-center justify-center gap-3">
                        <CheckCircle size={24} />
                        Project Setup Complete!
                      </span>
                    ) : (
                      'Generate Report'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                    <Plus size={20} />
                  </div>
                  <h2 className="text-2xl font-bold">Add New Client</h2>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-xl transition-colors duration-200"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8 space-y-8">
              {/* Limit note */}
              {!canAddMoreClients && (
                <p className="text-sm text-rose-600">
                  You’ve reached the client limit (1). Delete the existing client to add another.
                </p>
              )}

              {/* Client Name */}
              <div className="space-y-3">
                <label className="block text-lg font-bold text-slate-900">
                  Client Name
                </label>
                <input
                  type="text"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="Enter client name"
                  className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 text-slate-700 bg-slate-50 hover:bg-white"
                />
              </div>

              {/* Social Media OAuth Buttons */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900">Connect Social Media Accounts</h3>
                <p className="text-sm text-slate-600">Connect your client's social media accounts for seamless management</p>

                <div className="space-y-4">
                  {/* YouTube */}
                  <button
                    type="button"
                    onClick={handleYouTubeOAuth}
                    disabled={newClientName.trim() === ''}
                    className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${newClientName.trim() === ''
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : socialLinks.youtube === 'connected'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                  >
                    <Youtube size={20} />
                    {socialLinks.youtube === 'connected' ? 'Connected' : 'Connect YouTube'}
                  </button>

                  {/* Instagram */}
                  <button
                    type="button"
                    onClick={() => handleOAuthLogin('instagram')}
                    disabled={newClientName.trim() === ''}
                    className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${newClientName.trim() === ''
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : socialLinks.instagram === 'connected'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:from-pink-600 hover:to-purple-700'
                      }`}
                  >
                    <Instagram size={20} />
                    {socialLinks.instagram === 'connected' ? 'Connected' : 'Connect Instagram'}
                  </button>

                  {/* Facebook */}
                  <button
                    type="button"
                    onClick={() => handleOAuthLogin('facebook')}
                    disabled={newClientName.trim() === ''}
                    className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${newClientName.trim() === ''
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : socialLinks.facebook === 'connected'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                  >
                    <Facebook size={20} />
                    {socialLinks.facebook === 'connected' ? 'Connected' : 'Connect Facebook'}
                  </button>

                  {/* Google My Business */}
                  <button
                    type="button"
                    onClick={handleGoogleBusinessOAuth}
                    disabled={newClientName.trim() === ''}
                    className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${newClientName.trim() === ''
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : socialLinks.googleBusiness === 'connected'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 50 50"
                      fill="currentColor"
                    >
                      <path d="M 9.2832031 4 C 7.488935 4 5.9052102 5.2051958 5.4277344 6.9355469 L 2 19.365234 L 2 19.5 C 2 21.333655 2.770342 22.991752 4 24.175781 L 4 43 C 4 44.64497 5.3550302 46 7 46 L 43 46 C 44.64497 46 46 44.64497 46 43 L 46 24.175781 C 47.229658 22.991752 48 21.333655 48 19.5 L 48 19.365234 L 44.570312 6.9355469 C 44.092963 5.2056548 42.509782 4 40.714844 4 L 9.2832031 4 z M 9.2832031 6 L 14.853516 6 L 13.197266 18 L 4.4511719 18 L 7.3554688 7.46875 C 7.5959929 6.597101 8.3794712 6 9.2832031 6 z M 16.871094 6 L 24 6 L 24 18 L 15.216797 18 L 16.871094 6 z M 26 6 L 33.128906 6 L 34.783203 18 L 26 18 L 26 6 z M 35.146484 6 L 40.714844 6 C 41.619905 6 42.401927 6.596642 42.642578 7.46875 L 45.548828 18 L 36.802734 18 L 35.146484 6 z M 4.0644531 20 L 12.949219 20 C 12.699714 22.256206 10.826202 24 8.5 24 C 6.175282 24 4.3143567 22.254621 4.0644531 20 z M 15.099609 20 L 23.900391 20 C 23.642986 22.247621 21.820142 24 19.5 24 C 17.179858 24 15.357014 22.247621 15.099609 20 z M 26.099609 20 L 34.900391 20 C 34.642986 22.247621 32.820142 24 30.5 24 C 28.179858 24 26.357014 22.247621 26.099609 20 z M 37.050781 20 L 45.935547 20 C 45.685643 22.254621 43.824718 24 41.5 24 C 39.173798 24 37.300286 22.256206 37.050781 20 z M 25 22.748047 C 26.135537 24.654479 28.129125 26 30.5 26 C 32.82974 26 34.842617 24.748335 35.966797 22.888672 C 37.112706 24.749928 39.163177 26 41.5 26 C 42.385009 26 43.229585 25.821229 44 25.498047 L 44 43 C 44 43.56503 43.56503 44 43 44 L 7 44 C 6.4349698 44 6 43.56503 6 43 L 6 25.498047 C 6.7704149 25.821229 7.6149912 26 8.5 26 C 10.836823 26 12.887294 24.749928 14.033203 22.888672 C 15.157383 24.748335 17.17026 26 19.5 26 C 21.870875 26 23.864463 24.654479 25 22.748047 z M 35.5 29 C 31.916 29 29 31.916 29 35.5 C 29 39.084 31.916 42 35.5 42 C 39.084 42 42 39.084 42 35.5 C 42 35.331 41.986609 35.166 41.974609 35 L 36 35 L 36 37 L 39.724609 37 C 39.103609 38.742 37.453 40 35.5 40 C 33.019 40 31 37.981 31 35.5 C 31 33.019 33.019 31 35.5 31 C 36.996 31 38.313813 31.741187 39.132812 32.867188 L 40.564453 31.435547 C 39.371453 29.953547 37.546 29 35.5 29 z"></path>
                    </svg>
                    {socialLinks.googleBusiness === 'connected' ? 'Connected' : 'Connect Google My Business'}
                  </button>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 px-6 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={addNewClient}
                  disabled={!newClientName.trim() || !canAddMoreClients}
                  className="flex-1 py-4 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                >
                  Add Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

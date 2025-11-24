import React, { useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';

interface AdminPanelProps {
  // Props for admin functionality
}

function AdminPanel({}: AdminPanelProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleAdminLogin = () => {
    // Simple admin authentication (in production, use proper auth)
    if (adminKey === 'admin123') {
      setIsAuthenticated(true);
      toast.success('Admin access granted');
    } else {
      toast.error('Invalid admin key');
    }
  };

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-gray-700 transition"
      >
        Admin Panel
      </button>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
          <h3 className="text-lg font-semibold mb-4">Admin Access</h3>
          <input
            type="password"
            placeholder="Enter admin key"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded mb-4"
          />
          <div className="flex space-x-2">
            <button
              onClick={handleAdminLogin}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Login
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Admin Panel</h3>
          <button
            onClick={() => {
              setIsVisible(false);
              setIsAuthenticated(false);
              setAdminKey('');
            }}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Question Management */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">Question Management</h4>
            <p className="text-gray-600 text-sm mb-4">
              Manage generated questions, review content, and moderate submissions.
            </p>
            <div className="space-y-2">
              <button className="w-full bg-blue-100 text-blue-700 py-2 px-4 rounded hover:bg-blue-200">
                View All Questions
              </button>
              <button className="w-full bg-green-100 text-green-700 py-2 px-4 rounded hover:bg-green-200">
                Review Pending Questions
              </button>
              <button className="w-full bg-yellow-100 text-yellow-700 py-2 px-4 rounded hover:bg-yellow-200">
                Export Questions
              </button>
            </div>
          </div>

          {/* User Management */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">User Management</h4>
            <p className="text-gray-600 text-sm mb-4">
              Monitor user activity and manage user accounts.
            </p>
            <div className="space-y-2">
              <button className="w-full bg-purple-100 text-purple-700 py-2 px-4 rounded hover:bg-purple-200">
                View Users
              </button>
              <button className="w-full bg-indigo-100 text-indigo-700 py-2 px-4 rounded hover:bg-indigo-200">
                User Analytics
              </button>
            </div>
          </div>

          {/* System Settings */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">System Settings</h4>
            <p className="text-gray-600 text-sm mb-4">
              Configure system parameters and AI settings.
            </p>
            <div className="space-y-2">
              <button className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded hover:bg-gray-200">
                AI Configuration
              </button>
              <button className="w-full bg-red-100 text-red-700 py-2 px-4 rounded hover:bg-red-200">
                System Logs
              </button>
            </div>
          </div>

          {/* Database Status */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2">Database Status</h4>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <span className="text-sm text-gray-600">Database not implemented yet</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;

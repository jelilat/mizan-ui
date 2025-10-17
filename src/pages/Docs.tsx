import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Docs() {
  const navigate = useNavigate();

  useEffect(() => {
    window.location.href = 'https://github.com/yourusername/mizanpay/blob/main/SDK_DOCS.md';
  }, []);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#72ae92] border-t-transparent mx-auto mb-4" />
        <p className="text-gray-600">Redirecting to documentation...</p>
      </div>
    </div>
  );
}

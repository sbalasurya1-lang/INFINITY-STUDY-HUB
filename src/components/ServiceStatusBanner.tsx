import React, { useEffect, useState } from 'react';

/** Tells the owner/student plainly when AI or email is not connected, instead of failing silently. */
export const ServiceStatusBanner: React.FC = () => {
  const [msg, setMsg] = useState('');
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    Promise.all([fetch('/api/health').then((r) => r.json()), fetch('/api/public-config').then((r) => r.json())])
      .then(([h, c]) => {
        const problems: string[] = [];
        if (h && h.aiConfigured === false) problems.push('AI is not connected (server needs GEMINI_API_KEY)');
        if (c && c.mailConfigured === false) problems.push('email is not set up (server needs RESEND_API_KEY or SMTP settings)');
        setMsg(problems.join(' · '));
      })
      .catch(() => {});
  }, []);
  if (!msg || hidden) return null;
  return (
    <div className="fixed bottom-0 inset-x-0 z-[500] bg-amber-500 text-black text-xs sm:text-sm px-3 py-1.5 flex justify-between items-center">
      <span>⚠️ Site setup incomplete: {msg}.</span>
      <button className="font-bold ml-3" onClick={() => setHidden(true)}>✕</button>
    </div>
  );
};
export default ServiceStatusBanner;

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); setTimeout(onClose, 200); }, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border transition-all duration-200 max-w-sm ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
    } ${isSuccess ? 'bg-white border-emerald-100' : 'bg-white border-red-100'}`}>
      {isSuccess
        ? <CheckCircle className="text-emerald-500 shrink-0" size={18} />
        : <XCircle className="text-red-500 shrink-0" size={18} />
      }
      <p className="text-sm text-gray-800 font-medium">{message}</p>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 200); }} className="ml-1 text-gray-400 hover:text-gray-600">
        <X size={14} />
      </button>
    </div>
  );
}

"use client";

import { DrawRecord } from "@/types";
import { useEffect, useState } from "react";

interface RecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
}

export default function RecordModal({ isOpen, onClose, phone }: RecordModalProps) {
  const [records, setRecords] = useState<DrawRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取中奖记录
  const fetchRecords = async () => {
    if (!phone) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/records?phone=${encodeURIComponent(phone)}`);
      const data = await response.json();

      if (data.success) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error("获取中奖记录错误:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && phone) {
      fetchRecords();
    }
  }, [isOpen, phone]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm max-h-[80vh] flex flex-col shadow-2xl border-2 border-gray-100">
        {/* 头部 */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800">中奖记录</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        {/* 内容 */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-500">暂无中奖记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record, index) => (
                <div
                  key={record.id || index}
                  className="bg-gray-50 rounded-lg p-3 flex justify-between items-center"
                >
                  <div>
                    <p className="font-medium text-gray-800">{record.prizeName}</p>
                    <p className="text-xs text-gray-500">
                      {(record as any).formattedTime || record.drawTime}
                    </p>
                  </div>
                  <div className="text-2xl">🎁</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部 */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Wheel from "@/components/Wheel";
import PrizeModal from "@/components/PrizeModal";
import RecordModal from "@/components/RecordModal";
import { Prize } from "@/types";

export default function DrawPage() {
  const [phone, setPhone] = useState<string>("");
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [remainingDraws, setRemainingDraws] = useState<number>(0);
  const [dailyLimit, setDailyLimit] = useState<number>(3);
  const [isSpinning, setIsSpinning] = useState(false);
  const [targetIndex, setTargetIndex] = useState<number | null>(null);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const router = useRouter();

  // 检查登录状态
  useEffect(() => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
      router.push("/");
      return;
    }
    setPhone(userPhone);
  }, [router]);

  // 获取奖品列表和剩余次数
  const fetchData = useCallback(async () => {
    if (!phone) return;

    setLoading(true);
    try {
      // 获取奖品列表
      const prizesResponse = await fetch("/api/prizes");
      const prizesData = await prizesResponse.json();
      if (prizesData.success) {
        setPrizes(prizesData.prizes);
      }

      // 获取剩余抽奖次数
      const remainingResponse = await fetch(`/api/remaining?phone=${encodeURIComponent(phone)}`);
      const remainingData = await remainingResponse.json();
      if (remainingData.success) {
        setRemainingDraws(remainingData.remainingDraws);
        setDailyLimit(remainingData.dailyLimit);
      }
    } catch (err) {
      console.error("获取数据错误:", err);
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  }, [phone]);

  useEffect(() => {
    if (phone) {
      fetchData();
    }
  }, [phone, fetchData]);

  // 开始抽奖
  const handleDraw = async () => {
    if (isSpinning) return;
    if (remainingDraws <= 0) {
      setError("今日抽奖次数已用完");
      return;
    }

    setError("");
    setIsSpinning(true);

    try {
      const response = await fetch("/api/draw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (data.success) {
        // 设置目标奖品索引，开始旋转动画
        setTargetIndex(data.prizeIndex);
        setWonPrize(data.prize);
        setRemainingDraws(data.remainingDraws);
      } else {
        setIsSpinning(false);
        setError(data.message || "抽奖失败");
      }
    } catch (err) {
      console.error("抽奖错误:", err);
      setIsSpinning(false);
      setError("网络错误，请稍后重试");
    }
  };

  // 旋转完成回调
  const handleSpinComplete = useCallback(() => {
    setIsSpinning(false);
    setTargetIndex(null);
    if (wonPrize) {
      setShowPrizeModal(true);
    }
  }, [wonPrize]);

  // 关闭中奖弹窗
  const handleClosePrizeModal = () => {
    setShowPrizeModal(false);
    setWonPrize(null);
  };

  // 退出登录
  const handleLogout = () => {
    localStorage.removeItem("userPhone");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航 */}
      <div className="bg-white bg-opacity-20 backdrop-blur-sm p-4 flex justify-between items-center">
        <div className="text-white">
          <p className="text-sm opacity-80">当前用户</p>
          <p className="font-medium">
            {phone.slice(0, 3)}****{phone.slice(7)}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-white bg-opacity-20 px-4 py-2 rounded-lg text-white text-sm hover:bg-opacity-30 transition-colors"
        >
          退出
        </button>
      </div>

      {/* 主要内容 */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* 剩余次数显示 */}
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-6 py-2 mb-6">
          <p className="text-white text-center">
            今日剩余抽奖次数：
            <span className="font-bold text-yellow-300 text-xl">
              {" "}
              {remainingDraws}
            </span>
            <span className="text-sm opacity-80"> / {dailyLimit}</span>
          </p>
        </div>

        {/* 大转盘 */}
        <div className="mb-8">
          <Wheel
            prizes={prizes}
            isSpinning={isSpinning}
            targetIndex={targetIndex}
            onSpinComplete={handleSpinComplete}
          />
        </div>

        {/* 抽奖按钮 */}
        <button
          onClick={handleDraw}
          disabled={isSpinning || remainingDraws <= 0}
          className={`w-48 py-4 rounded-full font-bold text-lg shadow-lg transition-all ${
            isSpinning || remainingDraws <= 0
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:scale-105 active:scale-95"
          }`}
        >
          {isSpinning ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              抽奖中...
            </div>
          ) : remainingDraws <= 0 ? (
            "今日已抽完"
          ) : (
            "开始抽奖"
          )}
        </button>

        {/* 错误提示 */}
        {error && (
          <div className="mt-4 bg-red-500 bg-opacity-80 text-white px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}
      </div>

      {/* 底部操作栏 */}
      <div className="bg-white bg-opacity-20 backdrop-blur-sm p-4">
        <div className="flex justify-center gap-4">
          <button
            onClick={() => setShowRecordModal(true)}
            className="flex-1 max-w-32 bg-white bg-opacity-30 text-white py-3 rounded-lg font-medium hover:bg-opacity-40 transition-colors"
          >
            📋 中奖记录
          </button>
          <button
            onClick={fetchData}
            className="flex-1 max-w-32 bg-white bg-opacity-30 text-white py-3 rounded-lg font-medium hover:bg-opacity-40 transition-colors"
          >
            🔄 刷新
          </button>
        </div>
      </div>

      {/* 奖品列表展示 */}
      <div className="bg-white bg-opacity-10 backdrop-blur-sm p-4">
        <h3 className="text-white font-medium mb-3 text-center">奖品列表</h3>
        <div className="grid grid-cols-3 gap-2">
          {prizes.map((prize) => (
            <div
              key={prize.id}
              className="bg-white bg-opacity-20 rounded-lg p-2 text-center"
            >
              <div className="text-2xl mb-1">{prize.icon}</div>
              <p className="text-white text-xs font-medium">{prize.name}</p>
              <p className="text-white text-xs opacity-70">{prize.probabilityPercentage}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 中奖弹窗 */}
      <PrizeModal
        isOpen={showPrizeModal}
        onClose={handleClosePrizeModal}
        prize={wonPrize}
      />

      {/* 中奖记录弹窗 */}
      <RecordModal
        isOpen={showRecordModal}
        onClose={() => setShowRecordModal(false)}
        phone={phone}
      />
    </div>
  );
}

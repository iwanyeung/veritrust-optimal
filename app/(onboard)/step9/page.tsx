"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";

// 点击触发的五彩纸屑特效（轻量版，参考 Inspira UI Confetti 思路）
// 文档参考: https://inspira-ui.com/docs/zh-cn/components/special-effects/confetti
function ConfettiOverlay({
  visible,
  onComplete,
}: {
  visible: boolean;
  onComplete?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let running = true;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
      size: number;
    };

    const colors = ["#00FF85", "#00D9FF", "#FF6B9D", "#FFD93D", "#6BCF7F"];
    const particles: Particle[] = [];

    const createConfettiBurst = () => {
      const count = 120;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 3;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 4 + Math.random() * 2.5;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = 2 + Math.random() * 2;

        particles.push({
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.2,
          vy: Math.sin(angle) * speed + (Math.random() - 0.5) * 1.2,
          life: 0,
          maxLife: 80 + Math.random() * 40,
          color,
          size,
        });
      }
    };

    createConfettiBurst();

    const gravity = 0.08;

    const render = () => {
      if (!running) return;

      // 清空画布，不再添加半透明遮罩，避免形成全屏盖层感
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += gravity;

        const lifeRatio = 1 - p.life / p.maxLife;
        const alpha = Math.max(lifeRatio, 0) * 0.9;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        // 简单的方形 / 圆形纸屑随机组合
        if (i % 2 === 0) {
          const size = p.size * (0.7 + Math.random() * 0.6);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.life / p.maxLife) * Math.PI * 2);
          ctx.fillRect(-size / 2, -size / 2, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const endTimer = window.setTimeout(() => {
      running = false;
      cancelAnimationFrame(animationFrameId);
      onComplete?.();
    }, 2200);

    return () => {
      running = false;
      cancelAnimationFrame(animationFrameId);
      window.clearTimeout(endTimer);
      window.removeEventListener("resize", resize);
    };
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[60] pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: "block" }}
      />
    </div>
  );
}
export default function Step9Page() {
  const router = useRouter();
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // 标记onboarding流程完成
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('onboarding_completed_date', new Date().toISOString());
  }, []);

  const handleReturnToDashboard = () => {
    router.push('/');
  };

  const handleConfettiClick = () => {
    setShowConfetti(true);
  };

  return (
    <div className="relative flex flex-1 justify-center py-10 sm:py-20 px-4">
      {/* 点击触发的五彩纸屑特效 */}
      <ConfettiOverlay
        visible={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />
      {/* Warp Background 整页背景（仅 Step 9 使用） */}
      <div className="warp-bg" aria-hidden="true" />

      <div className="relative z-10 w-full" style={{ maxWidth: '896px' }}>
        <div className="w-full">
          {/* 主卡片内容 */}
          <div className="relative">
            <Card className="flex flex-col" style={{ width: '100%' }}>
              {/* Progress Bar */}
              <div className="flex flex-col gap-3 p-6 sm:p-8 border-b border-border-dark">
                <div className="flex gap-6 justify-between">
                  <p className="text-sm font-medium text-text-primary">Step 9 of 9: Complete</p>
                </div>
                <div className="h-2 w-full rounded-full bg-border-dark">
                  <div className="h-2 w-full rounded-full bg-primary transition-all duration-300"></div>
                </div>
              </div>

              {/* Main Content */}
              <div className="flex flex-col p-6 sm:p-10">
                {/* Success Section - Centered */}
                <div className="flex flex-col items-center text-center mb-8" style={{ width: '100%' }}>
                  {/* Logo + Confetti Trigger Button */}
                  <button
                    type="button"
                    onClick={handleConfettiClick}
                    className="flex items-center justify-center mb-6 focus:outline-none transition-transform duration-200 cursor-pointer hover:scale-105 hover:drop-shadow-[0_0_22px_rgba(0,255,133,0.80)] active:scale-95"
                    title="Celebrate"
                  >
                    <Image
                      src="/logos/Logo Big Green.png"
                      alt="VeriTrust Success"
                      width={96}
                      height={96}
                      className="object-contain"
                    />
                  </button>

                  {/* Title */}
                  <h1 
                    className="text-text-primary tracking-tight text-3xl font-bold leading-tight pb-3" 
                    style={{ 
                      width: '100%', 
                      maxWidth: '600px',
                      minWidth: '0',
                      boxSizing: 'border-box'
                    }}
                  >
                    Submission Successfully Received!
                  </h1>

                  {/* Description */}
                  <p 
                    className="text-text-secondary text-base font-normal leading-relaxed" 
                    style={{ 
                      width: '100%', 
                      maxWidth: '600px',
                      minWidth: '0',
                      boxSizing: 'border-box'
                    }}
                  >
                    Your onboarding materials are now under review. We&apos;ll notify you once verification is complete.
                  </p>
                </div>

                {/* Divider */}
                <div className="w-full border-t border-border-dark my-8"></div>

                {/* Timeline Section - Full Width */}
                <div className="w-full">
                  <h3 className="text-text-primary text-lg font-semibold mb-6 text-center" style={{ width: '100%', minWidth: '0' }}>
                    What Happens Next?
                  </h3>
                  
                  {/* Timeline Grid - Responsive Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {/* Timeline Item 1: Submission Received */}
                    <div className="flex flex-col items-center text-center p-6 rounded-lg bg-card-dark/60 border border-border-dark/60 backdrop-blur-sm">
                      <div className="flex-shrink-0 size-12 rounded-full bg-primary flex items-center justify-center text-background-dark mb-4">
                        <span className="material-symbols-outlined text-xl">check</span>
                      </div>
                      <h4 className="font-semibold text-text-primary mb-2 text-lg" style={{ width: '100%', minWidth: '0' }}>
                        Submission Received
                      </h4>
                      <p className="text-text-secondary text-sm leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        We have successfully received your documents and business information.
                      </p>
                    </div>

                    {/* Timeline Item 2: Under Review */}
                    <div className="flex flex-col items-center text-center p-6 rounded-lg bg-card-dark/70 border border-primary/30 backdrop-blur-sm">
                      <div className="flex-shrink-0 size-12 rounded-full bg-primary/30 text-primary flex items-center justify-center mb-4 animate-pulse">
                        <span className="material-symbols-outlined text-xl">hourglass_top</span>
                      </div>
                      <h4 className="font-semibold text-text-primary mb-2 text-lg" style={{ width: '100%', minWidth: '0' }}>
                        Under Review
                      </h4>
                      <p className="text-text-secondary text-sm leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        Our team is currently reviewing your submission. This typically takes 2-3 business days.
                      </p>
                    </div>

                    {/* Timeline Item 3: Verification Complete */}
                    <div className="flex flex-col items-center text-center p-6 rounded-lg bg-card-dark/60 border border-border-dark/60 backdrop-blur-sm">
                      <div className="flex-shrink-0 size-12 rounded-full border border-text-secondary/30 flex items-center justify-center mb-4">
                        <span className="material-symbols-outlined text-text-secondary/60 text-xl">shield</span>
                      </div>
                      <h4 className="font-semibold text-text-secondary/60 mb-2 text-lg" style={{ width: '100%', minWidth: '0' }}>
                        Verification Complete
                      </h4>
                      <p className="text-text-secondary/60 text-sm leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        You will receive an email notification once your account is fully verified and active.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Return to Dashboard Button */}
                <div className="w-full flex justify-center mt-4">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleReturnToDashboard}
                    className="w-full sm:w-auto sm:px-10"
                  >
                    Return to Dashboard
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


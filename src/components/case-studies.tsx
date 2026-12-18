"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, CheckCircle2, Package, Image as ImageIcon } from 'lucide-react';
import { m, useInView } from 'framer-motion';
import type { Project } from '../types';
import { ProjectModal } from './project-modal';
import { fetchPublicRecords } from '@/lib/crud';
import { MedicalCrossLoader } from './ui/medical-cross-loader';
import { RevealText } from './reveal-text';
import { WatermarkOverlay } from './ui/watermark-overlay';
import { getYoutubeEmbedSrc, SolutionCardImage } from './solution-card-image';
import {
  ALL_SOLUTION_CARDS,
  SOLUTION_TABS,
  mapSoftwareRecordToCardItem,
  mapTopicRecordToCardItem,
  type SoftwareRecord,
  type SolutionCardItem,
} from './solution-cards-data';

interface StickyProjectSectionProps {
  onSelectProject?: (project: Project) => void;
  initialCategories?: { id?: number; category_id: string; name: string }[];
  initialSoftwareRecords?: Record<string, unknown>[];
  initialProducts?: Record<string, unknown>[];
  initialSolutionTopics?: Record<string, unknown>[];
}

export const StickyProjectSection: React.FC<StickyProjectSectionProps> = ({
  onSelectProject,
  initialCategories,
  initialSoftwareRecords,
  initialSolutionTopics,
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: false, amount: 0.35 });
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/solutions/printing?type=printer');
    router.prefetch('/solutions/printing?type=supply');
    router.prefetch('/solutions/hardware');
    router.prefetch('/solutions/software');
    router.prefetch('/solutions/network');
    router.prefetch('/products');
  }, [router]);

  // แท็บเริ่มต้น: Printing & Supply Solution ตามที่ผู้ใช้ต้องการ
  const [activeTab, setActiveTab] = useState<string>('printing');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Dynamic Solution Category Tabs from DB / props / fallback
  const [solutionTabs, setSolutionTabs] = useState<{ id: string; label: string }[]>(() => {
    if (initialCategories && initialCategories.length > 0) {
      return initialCategories.map((c) => ({
        id: (c.category_id || '').toLowerCase(),
        label: c.name || c.category_id,
      }));
    }
    return SOLUTION_TABS.map((t) => ({ id: t.id, label: t.label }));
  });

  const hasLoadedTabsRef = useRef(false);

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return;
    if (hasLoadedTabsRef.current) return;
    hasLoadedTabsRef.current = true;
    fetch('/api/admin/categories')
      .then((res) => res.json())
      .then((json) => {
        if (json && json.success && Array.isArray(json.categories) && json.categories.length > 0) {
          const dynamicTabs = json.categories
            .filter((c: { is_active?: boolean }) => c.is_active !== false)
            .map((c: { category_id: string; name: string }) => ({
              id: (c.category_id || '').toLowerCase(),
              label: c.name || c.category_id,
            }));
          if (dynamicTabs.length > 0) setSolutionTabs(dynamicTabs);
        }
      })
      .catch((err) => console.log('Tabs API fallback:', err));
  }, [initialCategories]);

  // Cards from DB (Software)
  const initialCards = useMemo(() => {
    if (initialSoftwareRecords && initialSoftwareRecords.length > 0) {
      return initialSoftwareRecords.map((r, i) =>
        mapSoftwareRecordToCardItem(r as unknown as SoftwareRecord, i, initialSoftwareRecords.length)
      );
    }
    return [];
  }, [initialSoftwareRecords]);

  const [dynamicRecords, setDynamicRecords] = useState<SolutionCardItem[]>(initialCards);
  const [dbLoading, setDbLoading] = useState<boolean>(initialCards.length === 0);

  useEffect(() => {
    if (initialCards.length > 0) {
      setDynamicRecords(initialCards);
      setDbLoading(false);
    }
  }, [initialCards]);

  // Client-side fetch fallback from DB for Software
  useEffect(() => {
    if (dynamicRecords.length === 0) {
      setDbLoading(true);
      fetchPublicRecords<SoftwareRecord>({
        table: 'TB_PRODUCT_SOFTWARE',
        orderBy: 'id',
        orderDir: 'asc',
      })
        .then((records) => {
          if (records && records.length > 0) {
            setDynamicRecords(
              records.map((r, i) => mapSoftwareRecordToCardItem(r, i, records.length))
            );
          }
        })
        .catch((err) => console.error('Error loading software records from DB:', err))
        .finally(() => {
          setDbLoading(false);
        });
    }
  }, [dynamicRecords.length]);

  // Dynamic Solution Topics from TB_SOLUTION_TOPICS
  const initialTopics = useMemo(() => {
    if (initialSolutionTopics && initialSolutionTopics.length > 0) {
      return initialSolutionTopics.map((t, i) =>
        mapTopicRecordToCardItem(t, i, initialSolutionTopics.length)
      );
    }
    return [];
  }, [initialSolutionTopics]);

  const [dynamicTopics, setDynamicTopics] = useState<SolutionCardItem[]>(initialTopics);

  useEffect(() => {
    if (initialTopics.length > 0) {
      setDynamicTopics(initialTopics);
    }
  }, [initialTopics]);

  // Client-side fetch fallback for TB_SOLUTION_TOPICS
  useEffect(() => {
    if (dynamicTopics.length === 0) {
      fetchPublicRecords({
        table: 'TB_SOLUTION_TOPICS',
        orderBy: 'sort_order',
        orderDir: 'asc',
      })
        .then((records) => {
          if (records && records.length > 0) {
            const activeOnly = (records as Record<string, unknown>[]).filter(
              (r) => r.is_active !== false
            );
            if (activeOnly.length > 0) {
              setDynamicTopics(
                activeOnly.map((r, i) => mapTopicRecordToCardItem(r, i, activeOnly.length))
              );
            }
          }
        })
        .catch(() => {
          // Table doesn't exist yet, seamlessly falls back
        });
    }
  }, [dynamicTopics.length]);

  // Current cards:
  // - ถ้าเป็น Software: ดึงรายการระบบจากฐานข้อมูล TB_PRODUCT_SOFTWARE
  // - ถ้าเป็น หมวดอื่นๆ: ตรวจสอบ TB_SOLUTION_TOPICS ก่อน ถ้ามีให้ใช้จาก DB ถ้าไม่มีให้ใช้ ALL_SOLUTION_CARDS (Fallback)
  const currentCards = useMemo(() => {
    if (activeTab === 'software') {
      if (dbLoading) return [];
      const matched = dynamicRecords.filter((item) => item.tabCategory === 'software');
      return matched.map((item, idx) => ({
        ...item,
        counterText: `${String(idx + 1).padStart(2, '0')} / ${String(matched.length).padStart(2, '0')}`,
      }));
    }

    const matchedTopics = dynamicTopics.filter((item) => item.tabCategory === activeTab);
    if (matchedTopics.length > 0) {
      return matchedTopics.map((item, idx) => ({
        ...item,
        counterText: `${String(idx + 1).padStart(2, '0')} / ${String(matchedTopics.length).padStart(2, '0')}`,
      }));
    }

    const overviewCards = ALL_SOLUTION_CARDS.filter((item) => item.tabCategory === activeTab);
    return overviewCards.map((item, idx) => ({
      ...item,
      counterText: `${String(idx + 1).padStart(2, '0')} / ${String(overviewCards.length).padStart(2, '0')}`,
    }));
  }, [activeTab, dynamicRecords, dynamicTopics, dbLoading]);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
  };

  const handleSelectProject = (project: Project) => {
    if (onSelectProject) {
      onSelectProject(project);
    } else {
      setSelectedProject(project);
    }
  };

  const handleSelectCard = (cardItem: SolutionCardItem) => {
    if (cardItem.ctaLink) {
      router.push(cardItem.ctaLink);
      return;
    }
    if (cardItem.tabCategory === 'printing') {
      if (cardItem.id === 'printing-printer') {
        router.push('/solutions/printing?type=printer');
        return;
      }
      if (cardItem.id === 'printing-supplies') {
        router.push('/solutions/printing?type=supply');
        return;
      }
      router.push('/solutions/printing');
      return;
    }
    if (cardItem.tabCategory === 'hardware') {
      if (cardItem.id === 'hardware-barcode-scanner') {
        router.push('/solutions/hardware?sub=Handheld Barcode Scanner');
        return;
      }
      if (cardItem.id === 'hardware-computer-display') {
        router.push('/solutions/hardware?sub=Computer');
        return;
      }
      if (cardItem.id === 'hardware-equipment-power') {
        router.push('/solutions/hardware?sub=UPS');
        return;
      }
      router.push('/solutions/hardware');
      return;
    }
    if (cardItem.tabCategory === 'network') {
      if (cardItem.id === 'network-datacenter') {
        router.push('/solutions/network?type=server');
        return;
      }
      if (cardItem.id === 'network-firewall-wifi') {
        router.push('/solutions/network?type=firewall');
        return;
      }
      router.push('/solutions/network');
      return;
    }
    if (cardItem.tabCategory === 'software') {
      router.push('/solutions/software');
      return;
    }
    handleSelectProject(cardItem.project);
  };

  return (
    <section id="showcase" className="pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 bg-[#F8FAFC] text-slate-900 relative z-20 border-b border-slate-200/80 select-none">
      <div id="case-studies" className="w-[94%] max-w-[1500px] mx-auto px-2 sm:px-4 lg:px-6">
        {/* Section Header */}
        <div ref={headerRef} className="mb-6 sm:mb-8">
          <m.div
            key={isHeaderInView ? 'visible' : 'hidden'}
            initial={{ opacity: 0 }}
            animate={{ opacity: isHeaderInView ? 1 : 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <RevealText
              as="h2"
              text="IT Solution & Product"
              finalColor="#0F172A"
              isActive={isHeaderInView}
              colorize
              maxSweep={1.05}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.2]"
            />
          </m.div>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 font-normal">
            เลือกดูภาพรวมโซลูชันและผลิตภัณฑ์ตามหมวดหมู่การใช้งานที่ครอบคลุมทุกระบบโรงพยาบาลและองค์กร
          </p>
        </div>

        {/* Sticky Tab List / Pill Navigation Bar */}
        <div className="sticky top-0 z-30 py-2.5 sm:py-3 bg-[#F8FAFC]/95 backdrop-blur-md mb-6 sm:mb-8 -mx-2 px-2 sm:-mx-4 sm:px-4 transition-all">
          <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto py-2 px-1.5 -mx-1.5 no-scrollbar">
            {solutionTabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`shrink-0 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${isActive
                      ? 'bg-[#0062FF] text-white border border-[#0062FF] shadow-sm shadow-blue-500/25 scale-[1.02]'
                      : 'bg-white text-slate-700 border border-slate-200/90 hover:border-blue-200 hover:text-[#0052CC] hover:bg-blue-50/40 shadow-2xs'
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Cards Stage or Loading / Empty State */}
        {activeTab === 'software' && dbLoading ? (
          <div className="min-h-[500px] sm:min-h-[660px] md:min-h-[760px] rounded-[32px] sm:rounded-[36px] bg-white border border-slate-200/90 shadow-sm p-4 sm:p-8 flex flex-col items-center justify-center text-center my-6 overflow-hidden">
            <MedicalCrossLoader size="lg" />
          </div>
        ) : currentCards.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-12 text-center my-8 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 flex items-center justify-center text-[#0066FF]">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">ยังไม่มีข้อมูลในหมวดหมู่นี้</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              ขณะนี้ยังไม่มีข้อมูลโซลูชันในหมวดหมู่นี้ คุณสามารถเลือกดูหมวดหมู่อื่นๆ หรือติดต่อทีมงานเพื่อสอบถามรายละเอียด
            </p>
          </div>
        ) : (
          <div className="relative space-y-10 lg:space-y-14">
            {currentCards.map((cardItem, index) => {
              const topOffset = 84 + Math.min(index, 1) * 16;
              const project = cardItem.project;
              const youtubeEmbedSrc = project.videoUrl ? getYoutubeEmbedSrc(project.videoUrl) : null;

              return (
                <m.div
                  key={cardItem.id}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  style={{ top: `${topOffset}px` }}
                  suppressHydrationWarning
                  className="sticky rounded-[24px] sm:rounded-[32px] lg:rounded-[36px] bg-[#FFFFFF] border border-blue-100/90 shadow-[0_20px_50px_rgba(0,102,255,0.06)] overflow-hidden transition-all duration-300"
                >
                  {/* Top Browser Window Bar */}
                  <div className="px-6 sm:px-8 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] inline-block" />
                      </div>
                      <span className="text-xs font-medium text-slate-600 ml-2 truncate">
                        {cardItem.urlPath}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-600 bg-white px-2.5 py-1 rounded-md border border-slate-200/80">
                        {project.category}
                      </span>
                    </div>
                  </div>

                  {/* Main Card Body */}
                  <div className="flex flex-col-reverse lg:flex-row lg:min-h-[500px]">
                    {/* Left Column: Product Information */}
                    <div className="w-full lg:w-[38%] p-6 sm:p-8 lg:p-8 xl:p-9 flex flex-col justify-between border-t lg:border-t-0 lg:border-r border-slate-100 bg-[#FFFFFF] shrink-0">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <span className="inline-flex items-center justify-center text-xs font-mono font-semibold text-[#0052CC] bg-blue-50/90 px-3 py-1 rounded-full border border-blue-100 leading-none">
                            {cardItem.counterText}
                          </span>
                          <span className="text-xs text-slate-600 font-medium">
                            {cardItem.clientSubtitle}
                          </span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-[#0F172A] leading-tight">
                          {project.name}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal whitespace-pre-line">
                          {project.shortDescription || project.fullDescription}
                        </p>

                        {project.deliverables && project.deliverables.length > 0 && (
                          <div className="hidden lg:block space-y-2 pt-1">
                            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold">
                              KEY FEATURES :
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {project.deliverables.slice(0, 3).map((item, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50/80 text-xs text-slate-700 border border-slate-200/80 font-medium"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                                  <span>{item}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom Action Area */}
                      <div className="pt-6 sm:pt-8 mt-4 sm:mt-6 border-t border-slate-100/90">
                        {project.metrics && project.metrics.length > 0 && (
                          <div className="grid grid-cols-2 gap-4 mb-5 sm:mb-6">
                            <div>
                              <p className="text-2xl sm:text-3xl font-bold text-[#0066FF] tracking-tight">
                                {project.metrics[0].value}
                              </p>
                              <p className="text-xs text-slate-600 mt-1 font-normal leading-snug">
                                {project.metrics[0].label}
                              </p>
                            </div>
                            {project.metrics[1] && (
                              <div>
                                <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                                  {project.metrics[1].value}
                                </p>
                                <p className="text-xs text-slate-600 mt-1 font-normal leading-snug">
                                  {project.metrics[1].label}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* CTA Button ลิงก์ตรงไปหน้า Product เสมอ */}
                        {cardItem.ctaLink ? (
                          <Link
                            href={cardItem.ctaLink}
                            prefetch={true}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูสินค้าทั้งหมด'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        ) : cardItem.tabCategory === 'printing' ? (
                          <Link
                            href={
                              cardItem.id === 'printing-printer'
                                ? '/solutions/printing?type=printer'
                                : '/solutions/printing?type=supply'
                            }
                            prefetch={true}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูสินค้าทั้งหมด'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        ) : cardItem.tabCategory === 'network' ? (
                          <Link
                            href={
                              cardItem.id === 'network-datacenter'
                                ? '/solutions/network?type=server'
                                : '/solutions/network?type=firewall'
                            }
                            prefetch={true}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูสินค้า Network ทั้งหมด'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        ) : cardItem.tabCategory === 'hardware' ? (
                          <Link
                            href={
                              cardItem.id === 'hardware-barcode-scanner'
                                ? '/solutions/hardware?sub=Handheld Barcode Scanner'
                                : cardItem.id === 'hardware-computer-display'
                                  ? '/solutions/hardware?sub=Computer'
                                  : cardItem.id === 'hardware-equipment-power'
                                    ? '/solutions/hardware?sub=UPS'
                                    : '/solutions/hardware'
                            }
                            prefetch={true}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูสินค้าทั้งหมด'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        ) : cardItem.tabCategory === 'software' ? (
                          <Link
                            href="/solutions/software"
                            prefetch={true}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูรายละเอียดระบบ'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        ) : (
                          <button
                            onClick={() => handleSelectCard(cardItem)}
                            className="w-full py-3.5 px-6 rounded-full bg-[#0062FF] hover:bg-[#0052CC] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(0,98,255,0.3)] hover:shadow-[0_12px_28px_rgba(0,98,255,0.45)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
                          >
                            <span>{cardItem.ctaText || 'ดูรายละเอียด'}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Preview / Media */}
                    <div
                      onClick={() => handleSelectCard(cardItem)}
                      className={`w-full lg:w-[62%] relative overflow-hidden group cursor-pointer flex items-center justify-center ${cardItem.isProductPhoto
                          ? 'p-0 bg-slate-100 min-h-0 md:min-h-[420px] lg:min-h-full'
                          : 'p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-slate-50/80 to-blue-50/20 min-h-[300px] sm:min-h-[400px] lg:min-h-full'
                        }`}
                    >
                      {project.videoUrl ? (
                        <div className="relative w-full max-w-[760px] my-auto flex flex-col items-center justify-center">
                          <div className="relative w-full rounded-t-xl bg-black border-[6px] sm:border-[8px] border-slate-900 shadow-[0_20px_50px_rgba(0,102,255,0.12)] overflow-hidden aspect-[16/10]">
                            {youtubeEmbedSrc ? (
                              <iframe
                                src={youtubeEmbedSrc}
                                title={project.name}
                                loading="lazy"
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                              />
                            ) : (
                              <video
                                src={project.videoUrl}
                                poster={project.coverImage || undefined}
                                preload="metadata"
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="w-full h-full object-contain"
                              />
                            )}
                          </div>
                          <div className="relative w-full h-3 sm:h-3.5 bg-gradient-to-b from-slate-200 to-slate-300 rounded-b-xl border-t border-slate-400/80 shadow-md flex justify-center items-start">
                            <div className="w-20 h-1.5 rounded-b-sm bg-slate-400" />
                          </div>
                        </div>
                      ) : cardItem.isProductPhoto ? (
                        <div className="relative w-full aspect-[16/10] md:aspect-auto md:h-full md:min-h-[420px] lg:min-h-[500px] overflow-hidden bg-slate-100 group/photo flex items-center justify-center">
                          {project.coverImage ? (
                            <>
                              <SolutionCardImage
                                src={project.coverImage}
                                alt={project.name}
                                width={1200}
                                height={750}
                                priority={index === 0}
                                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover/photo:scale-[1.03]"
                              />
                              <WatermarkOverlay />
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-2 py-20 text-slate-600">
                              <ImageIcon className="w-12 h-12 opacity-60" />
                              <span className="text-xs font-medium">ยังไม่มีรูปภาพ</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="relative w-full max-w-[760px] my-auto transition-transform duration-500 ease-out group-hover:scale-[1.015] flex flex-col items-center justify-center">
                          <div className="relative w-full rounded-t-xl bg-[#0F172A] border-[6px] sm:border-[8px] border-slate-900 shadow-[0_20px_50px_rgba(0,102,255,0.12)] overflow-hidden aspect-[16/10] flex items-center justify-center">
                            {project.coverImage ? (
                              <>
                                <SolutionCardImage
                                  src={project.coverImage}
                                  alt={project.name}
                                  priority={index === 0}
                                  className="w-full h-full object-cover object-top"
                                />
                                <WatermarkOverlay />
                              </>
                            ) : (
                              <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-600">
                                <ImageIcon className="w-12 h-12 opacity-60" />
                                <span className="text-xs font-medium">ยังไม่มีรูปภาพ</span>
                              </div>
                            )}
                          </div>

                          <div className="relative w-full h-3 sm:h-3.5 bg-gradient-to-b from-slate-200 to-slate-300 rounded-b-xl border-t border-slate-400/80 shadow-md flex justify-center items-start">
                            <div className="w-20 h-1.5 rounded-b-sm bg-slate-400" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </m.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};

export const CaseStudies = StickyProjectSection;

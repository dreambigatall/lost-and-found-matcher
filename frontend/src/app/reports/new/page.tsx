'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { ReportType, TimePeriod, CreateReportInput } from '@/lib/types';
import {
  ArrowLeft,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Tag,
  Palette,
  FileText,
  UserCheck,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

const CATEGORIES = [
  { value: 'electronics', label: 'Electronics (Phones, Laptops, Earbuds, Tablets)' },
  { value: 'backpacks_bags', label: 'Backpacks & Bags (Backpacks, Totes, Purses)' },
  { value: 'wallets_cards', label: 'Wallets & IDs (Student Card, Wallet, Badge)' },
  { value: 'keys', label: 'Keys & Keychains (Car Keys, Dorm Keys, Fobs)' },
  { value: 'bottles_mugs', label: 'Bottles & Drinkware (Hydro Flask, Tumbler, Mug)' },
  { value: 'clothing_apparel', label: 'Clothing & Apparel (Jackets, Hoodies, Hats)' },
  { value: 'accessories', label: 'Accessories (Glasses, Watch, Umbrella)' },
  { value: 'other', label: 'Other / Miscellaneous' },
];

const COLOR_OPTIONS = ['Black', 'Blue', 'Navy', 'Grey', 'Silver', 'White', 'Red', 'Green', 'Yellow', 'Brown', 'Purple', 'Pink'];

const LOCATION_SUGGESTIONS = [
  'Main Library',
  'Cafeteria',
  'Coffee Shop beside Cafeteria',
  'Student Center Lounge',
  'Science Building Room 204',
  'Gymnasium Sports Complex',
  'Football Field Stadium',
  'Parking Lot B',
];

function NewReportForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [type, setType] = useState<ReportType>('lost');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('electronics');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('afternoon');
  const [distinctiveDetails, setDistinctiveDetails] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    const requestedType = searchParams.get('type');
    if (requestedType === 'found' || requestedType === 'lost') {
      setType(requestedType);
    }
  }, [searchParams]);

  const handleSetQuickDate = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    setEventDate(d.toISOString().split('T')[0]);
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!itemName.trim() && !category.trim()) {
      errs.itemName = 'Please provide an item name or category';
    }

    if (!description.trim()) {
      errs.description = 'Description is required';
    } else if (description.trim().length < 5) {
      errs.description = 'Description must be at least 5 characters';
    }

    if (!eventDate) {
      errs.eventDate = 'Date is required';
    } else {
      const selected = new Date(eventDate);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (selected > tomorrow) {
        errs.eventDate = 'Event date cannot be in the future';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      const payload: CreateReportInput = {
        type,
        item_name: itemName.trim() || 'Item',
        category,
        description: description.trim(),
        color: color.trim() || undefined,
        brand: brand.trim() || undefined,
        location: location.trim() || undefined,
        event_date: eventDate,
        time_period: timePeriod,
        distinctive_details: distinctiveDetails.trim() || undefined,
        contact_info: contactInfo.trim() || undefined,
      };

      const res = await api.createReport(payload);
      router.push(`/reports/${res.report.id}?created=true`);
    } catch (err: any) {
      if (err instanceof ApiError && err.details) {
        const fieldErrors: Record<string, string> = {};
        for (const [key, msgs] of Object.entries(err.details)) {
          fieldErrors[key] = msgs.join(', ');
        }
        setErrors(fieldErrors);
      }
      setGeneralError(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 card-shadow">
      <div className="border-b border-slate-100 pb-6 mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Submit a Campus Report
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Provide details about the item. Required fields are marked, while optional details increase matching precision.
        </p>
      </div>

      {generalError && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Submission Error</p>
            <p className="mt-0.5">{generalError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Segmented Type Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            Report Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`py-3.5 px-4 rounded-xl border text-sm font-bold flex items-center justify-center space-x-2 transition ${
                type === 'lost'
                  ? 'bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-500/20'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>I Lost Something</span>
            </button>

            <button
              type="button"
              onClick={() => setType('found')}
              className={`py-3.5 px-4 rounded-xl border text-sm font-bold flex items-center justify-center space-x-2 transition ${
                type === 'found'
                  ? 'bg-teal-50 border-teal-500 text-teal-700 ring-2 ring-teal-500/20'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              <span>I Found Something</span>
            </button>
          </div>
        </div>

        {/* Item Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="itemName" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="itemName"
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={type === 'lost' ? 'e.g., Black AirPods Pro Case' : 'e.g., Dark Wireless Earbud Case'}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
                errors.itemName ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
              }`}
            />
            {errors.itemName && <p className="text-xs text-rose-600 mt-1">{errors.itemName}</p>}
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="description" className="text-xs font-semibold text-slate-700">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400">{description.length}/2000 chars</span>
          </div>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              type === 'lost'
                ? 'Describe what happened, what was inside, any distinctive markings...'
                : 'Describe where and how you found the item, its condition...'
            }
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
              errors.description ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
            }`}
          />
          {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
        </div>

        {/* Date & Time Period */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="eventDate" className="text-xs font-semibold text-slate-700">
                {type === 'lost' ? 'Date Lost' : 'Date Found'} <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={() => handleSetQuickDate(0)}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium px-1.5 py-0.5 rounded bg-indigo-50"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickDate(1)}
                  className="text-[11px] text-slate-600 hover:text-slate-800 font-medium px-1.5 py-0.5 rounded bg-slate-100"
                >
                  Yesterday
                </button>
              </div>
            </div>
            <input
              id="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition ${
                errors.eventDate ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
              }`}
            />
            {errors.eventDate && <p className="text-xs text-rose-600 mt-1">{errors.eventDate}</p>}
          </div>

          <div>
            <label htmlFor="timePeriod" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Time Period (Optional)
            </label>
            <select
              id="timePeriod"
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value as TimePeriod)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            >
              <option value="morning">Morning (8:00 AM – 12:00 PM)</option>
              <option value="afternoon">Afternoon (12:00 PM – 5:00 PM)</option>
              <option value="evening">Evening (5:00 PM – 9:00 PM)</option>
              <option value="night">Night (9:00 PM onwards)</option>
              <option value="unknown">Unknown / Not sure</option>
            </select>
          </div>
        </div>

        {/* Location & Quick Chips */}
        <div>
          <label htmlFor="location" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Campus Location (Optional)
          </label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Main Library 2nd floor, Cafeteria, Science Hall 204..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-[11px] text-slate-400 py-0.5">Quick hints:</span>
            {LOCATION_SUGGESTIONS.slice(0, 5).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition"
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Color & Brand */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="color" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Color (Optional)
            </label>
            <input
              id="color"
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="e.g., Black, Navy, Silver, Burgundy..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
            <div className="flex flex-wrap gap-1 mt-2">
              {COLOR_OPTIONS.slice(0, 7).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="brand" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Brand / Manufacturer (Optional)
            </label>
            <input
              id="brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g., Apple, Samsung, Nike, Herschel..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Distinctive Details */}
        <div>
          <label htmlFor="distinctiveDetails" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Distinctive Markings & Details (Optional)
          </label>
          <textarea
            id="distinctiveDetails"
            rows={2}
            value={distinctiveDetails}
            onChange={(e) => setDistinctiveDetails(e.target.value)}
            placeholder="e.g., Yellow NASA astronaut sticker, initials 'J.K.' on inside, broken left zipper strap..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Distinctive details like stickers or cracks provide strong matching confidence signals.
          </p>
        </div>

        {/* Contact Information */}
        <div>
          <label htmlFor="contactInfo" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Contact Information (Optional)
          </label>
          <input
            id="contactInfo"
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder="e.g., student.email@campus.edu or desk phone"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
        </div>

        {/* Form Actions */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-end space-x-3">
          <Link
            href="/reports"
            className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center space-x-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition disabled:opacity-50 active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{submitting ? 'Submitting & Matching...' : 'Submit Report'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewReportPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <Link
          href="/reports"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to reports</span>
        </Link>
      </div>

      <Suspense fallback={<div className="h-96 bg-white rounded-3xl border border-slate-200 animate-pulse" />}>
        <NewReportForm />
      </Suspense>
    </div>
  );
}

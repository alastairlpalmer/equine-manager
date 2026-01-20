'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Syringe,
  Stethoscope,
  Hammer,
  Pill,
  Heart,
  AlertCircle,
} from 'lucide-react';
import { getCalendarEvents } from '@/lib/api';
import type { CalendarEvent, CalendarEventType } from '@/lib/types';
import { useToast } from '@/components/ui/Toast';

const eventTypeConfig: Record<CalendarEventType, { icon: typeof Syringe; color: string; label: string }> = {
  vaccination: { icon: Syringe, color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Vaccination' },
  vet_visit: { icon: Stethoscope, color: 'bg-purple-100 text-purple-700 border-purple-200', label: 'Vet Visit' },
  vet_followup: { icon: Stethoscope, color: 'bg-purple-100 text-purple-700 border-purple-200', label: 'Vet Follow-up' },
  farrier: { icon: Hammer, color: 'bg-orange-100 text-orange-700 border-orange-200', label: 'Farrier' },
  worming: { icon: Pill, color: 'bg-green-100 text-green-700 border-green-200', label: 'Worming' },
  foaling: { icon: Heart, color: 'bg-pink-100 text-pink-700 border-pink-200', label: 'Foaling' },
  arrival: { icon: AlertCircle, color: 'bg-teal-100 text-teal-700 border-teal-200', label: 'Arrival' },
  departure: { icon: AlertCircle, color: 'bg-gray-100 text-gray-700 border-gray-200', label: 'Departure' },
};

const statusColors: Record<string, string> = {
  overdue: 'ring-2 ring-red-400',
  urgent: 'ring-2 ring-yellow-400',
  upcoming: '',
  scheduled: '',
};

export default function CalendarPage() {
  const { showToast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Get month boundaries
  const monthStart = useMemo(() => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    return date;
  }, [currentDate]);

  const monthEnd = useMemo(() => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    return date;
  }, [currentDate]);

  // Get calendar grid boundaries (includes partial weeks)
  const calendarStart = useMemo(() => {
    const date = new Date(monthStart);
    date.setDate(date.getDate() - date.getDay()); // Start from Sunday
    return date;
  }, [monthStart]);

  const calendarEnd = useMemo(() => {
    const date = new Date(monthEnd);
    date.setDate(date.getDate() + (6 - date.getDay())); // End on Saturday
    return date;
  }, [monthEnd]);

  useEffect(() => {
    loadEvents();
  }, [calendarStart, calendarEnd]);

  async function loadEvents() {
    try {
      setLoading(true);
      const data = await getCalendarEvents(
        calendarStart.toISOString().split('T')[0],
        calendarEnd.toISOString().split('T')[0]
      );
      setEvents(data);
    } catch (err) {
      showToast('Failed to load calendar events', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days: Date[] = [];
    const current = new Date(calendarStart);
    while (current <= calendarEnd) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  }, [calendarStart, calendarEnd]);

  // Group events by date
  const eventsByDate = useMemo(() => {
    const grouped: Record<string, CalendarEvent[]> = {};
    events.forEach((event) => {
      const dateKey = event.event_date;
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(event);
    });
    return grouped;
  }, [events]);

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const formatDateKey = (date: Date) => date.toISOString().split('T')[0];
  const isToday = (date: Date) => formatDateKey(date) === formatDateKey(new Date());
  const isCurrentMonth = (date: Date) => date.getMonth() === currentDate.getMonth();
  const isSelected = (date: Date) => formatDateKey(date) === selectedDate;

  const selectedDayEvents = selectedDate ? eventsByDate[selectedDate] || [] : [];

  // Compute status from event date
  const getEventStatus = (event: CalendarEvent): string => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(event.event_date);
    eventDate.setHours(0, 0, 0, 0);
    const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil < 0) return 'overdue';
    if (daysUntil <= 7) return 'urgent';
    if (daysUntil <= 14) return 'upcoming';
    return 'scheduled';
  };

  // Summary of upcoming items
  const overdueCount = events.filter((e) => getEventStatus(e) === 'overdue').length;
  const urgentCount = events.filter((e) => getEventStatus(e) === 'urgent').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-description">
            Upcoming vaccinations, vet visits, farrier, worming, and foaling dates
          </p>
        </div>
        {(overdueCount > 0 || urgentCount > 0) && (
          <div className="flex gap-2">
            {overdueCount > 0 && (
              <span className="badge bg-red-100 text-red-700">
                {overdueCount} overdue
              </span>
            )}
            {urgentCount > 0 && (
              <span className="badge bg-yellow-100 text-yellow-700">
                {urgentCount} due soon
              </span>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="card">
        <div className="card-body py-3">
          <div className="flex flex-wrap gap-4">
            {Object.entries(eventTypeConfig).map(([type, config]) => {
              const Icon = config.icon;
              return (
                <div key={type} className="flex items-center gap-2 text-sm">
                  <div className={`p-1 rounded ${config.color}`}>
                    <Icon className="w-3 h-3" />
                  </div>
                  <span className="text-stone-600">{config.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 card">
          {/* Month Navigation */}
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-stone-800">
              {currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={goToToday}
                className="btn btn-ghost text-sm"
              >
                Today
              </button>
              <button
                onClick={() => navigateMonth(-1)}
                className="btn btn-ghost p-2"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigateMonth(1)}
                className="btn btn-ghost p-2"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="card-body p-2">
            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-stone-500 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date) => {
                const dateKey = formatDateKey(date);
                const dayEvents = eventsByDate[dateKey] || [];
                const hasOverdue = dayEvents.some((e) => getEventStatus(e) === 'overdue');
                const hasUrgent = dayEvents.some((e) => getEventStatus(e) === 'urgent');

                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedDate(dateKey)}
                    className={`
                      min-h-[80px] p-1 rounded-lg border text-left transition-all
                      ${isCurrentMonth(date) ? 'bg-white' : 'bg-stone-50'}
                      ${isSelected(date) ? 'border-stone-400 ring-2 ring-stone-200' : 'border-stone-100'}
                      ${isToday(date) ? 'bg-stone-100' : ''}
                      hover:border-stone-300
                    `}
                  >
                    <div className={`
                      text-sm font-medium mb-1
                      ${isCurrentMonth(date) ? 'text-stone-800' : 'text-stone-400'}
                      ${isToday(date) ? 'text-stone-900' : ''}
                    `}>
                      {date.getDate()}
                    </div>
                    
                    {dayEvents.length > 0 && (
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((event, idx) => {
                          const config = eventTypeConfig[event.event_type];
                          const Icon = config.icon;
                          const eventStatus = getEventStatus(event);
                          return (
                            <div
                              key={idx}
                              className={`
                                flex items-center gap-1 px-1 py-0.5 rounded text-xs truncate
                                ${config.color}
                                ${statusColors[eventStatus]}
                              `}
                              title={`${event.livestock_name}: ${event.title}`}
                            >
                              <Icon className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{event.livestock_name}</span>
                            </div>
                          );
                        })}
                        {dayEvents.length > 3 && (
                          <div className="text-xs text-stone-500 px-1">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Day Detail */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-stone-800">
              {selectedDate
                ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })
                : 'Select a day'}
            </h3>
          </div>
          <div className="card-body p-0">
            {!selectedDate ? (
              <div className="p-6 text-center text-stone-500">
                Click on a day to see details
              </div>
            ) : selectedDayEvents.length === 0 ? (
              <div className="p-6 text-center text-stone-500">
                No events on this day
              </div>
            ) : (
              <ul className="divide-y divide-stone-100">
                {selectedDayEvents.map((event, idx) => {
                  const config = eventTypeConfig[event.event_type];
                  const Icon = config.icon;
                  const eventStatus = getEventStatus(event);
                  return (
                    <li key={idx} className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${config.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/livestock/${event.livestock_id}`}
                              className="font-medium text-stone-800 hover:underline"
                            >
                              {event.livestock_name}
                            </Link>
                            {eventStatus === 'overdue' && (
                              <span className="badge bg-red-100 text-red-700 text-xs">
                                Overdue
                              </span>
                            )}
                            {eventStatus === 'urgent' && (
                              <span className="badge bg-yellow-100 text-yellow-700 text-xs">
                                Due soon
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-stone-600">{event.title}</div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-white/50 flex items-center justify-center z-50">
          <div className="text-stone-500">Loading calendar...</div>
        </div>
      )}
    </div>
  );
}

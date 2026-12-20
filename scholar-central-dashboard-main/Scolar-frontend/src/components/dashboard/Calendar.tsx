
import React from 'react';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const currentDate = new Date();
const currentDay = currentDate.getDate();

type CalendarProps = {
  events?: {
    day: number;
    title: string;
    type: 'exam' | 'holiday' | 'meeting';
  }[];
  className?: string;
};

const Calendar: React.FC<CalendarProps> = ({ events = [], className = "" }) => {
  // Get days in current month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Get first day of month
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  // Generate calendar days
  const calendarDays = [];
  
  // Add empty cells for days before first day of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  
  // Add days of month
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }
  
  // Find events for each day
  const getEventForDay = (day: number) => {
    return events.find(event => event.day === day);
  };

  return (
    <div className={`dashboard-card ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="stat-label">Calendar</h3>
        <div className="text-sm font-medium text-gray-700">
          {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {daysOfWeek.map(day => (
          <div key={day} className="text-xs font-medium text-gray-500 text-center py-1">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          const event = day ? getEventForDay(day) : null;
          
          let eventClass = '';
          if (event) {
            switch (event.type) {
              case 'exam':
                eventClass = 'bg-red-50 text-red-700';
                break;
              case 'holiday':
                eventClass = 'bg-green-50 text-green-700';
                break;
              case 'meeting':
                eventClass = 'bg-blue-50 text-blue-700';
                break;
            }
          }
          
          return (
            <div 
              key={index}
              className={`
                ${!day ? 'text-gray-300' : 'hover:bg-gray-50'} 
                ${day === currentDay ? 'bg-primary-50 text-primary-700' : ''}
                ${eventClass}
                text-center py-1 text-sm rounded-md cursor-pointer relative
              `}
            >
              {day}
              {event && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full bg-current"></div>
              )}
            </div>
          );
        })}
      </div>
      
      <div className="mt-3">
        {events.map((event, index) => (
          <div key={index} className="flex items-center gap-2 text-xs mb-1">
            <span className={`
              w-2 h-2 rounded-full 
              ${event.type === 'exam' ? 'bg-red-500' : ''}
              ${event.type === 'holiday' ? 'bg-green-500' : ''}
              ${event.type === 'meeting' ? 'bg-blue-500' : ''}
            `}></span>
            <span>{event.title} ({event.day})</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calendar;

// Wrapper for Barbershop-main AgendaPage (Calendario)
import { useState } from 'react';
import '../../styles/features/barber-calendar.css';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import AgendaPage from 'barbershop-main/src/pages/AgendaPage/AgendaPage.js';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import SchedulePage from 'barbershop-main/src/pages/SchedulePage/SchedulePage.js';

type BarberCalendarView = 'agenda' | 'horarios';

export default function AgendaBarberPage() {
  const [view, setView] = useState<BarberCalendarView>('agenda');

  return (
    <div>
      <div className="barber-calendar-tabs-container compact-next">
        <div className="barber-calendar-tabs">
        <button
          type="button"
          className={`barber-calendar-tab ${view === 'agenda' ? 'active' : ''}`}
          onClick={() => setView('agenda')}
        >
          Agenda
        </button>
        <button
          type="button"
          className={`barber-calendar-tab ${view === 'horarios' ? 'active' : ''}`}
          onClick={() => setView('horarios')}
        >
          Horarios
        </button>
        </div>
      </div>

      {view === 'agenda' ? <AgendaPage /> : <SchedulePage />}
    </div>
  );
}

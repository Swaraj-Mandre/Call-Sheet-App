import { createId } from './sheet.js'

// A ready-made shoot day, so anyone opening the live link can see a full
// sheet with one tap instead of typing ten rows first. The film and the
// people are made up; the places are real spots in Kochi.
// Rows are deliberately NOT in time order: the app sorts them.
export function createSampleSheet() {
  return {
    title: 'Monsoon Express',
    date: nextDayIso(),
    location: 'Fort Kochi Beach, near the Chinese fishing nets',
    generalCall: '06:00',
    scenes: [
      { id: createId(), number: '14', description: 'Meera finds the letter in the tea shop', time: '10:30' },
      { id: createId(), number: '12A', description: 'Sunrise chase along the fishing nets', time: '06:45' },
      { id: createId(), number: '27', description: 'Ferry to Vypin, the argument on deck', time: '14:00' },
      { id: createId(), number: '12', description: 'Arjun waits at the jetty, wide shot', time: '06:45' },
      { id: createId(), number: '31', description: 'Golden hour: the two of them on the sea wall', time: '17:15' },
    ],
    cast: [
      { id: createId(), name: 'Rahul Menon', character: 'Arjun', callTime: '05:30' },
      { id: createId(), name: 'Anjali Nair', character: 'Meera', callTime: '05:45' },
      { id: createId(), name: 'Thomas Kurian', character: 'Ferry captain', callTime: '12:30' },
      { id: createId(), name: 'Divya Pillai', character: 'Tea shop owner', callTime: '09:00' },
    ],
  }
}

// Tomorrow's date as "YYYY-MM-DD", in the viewer's own time zone.
function nextDayIso() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

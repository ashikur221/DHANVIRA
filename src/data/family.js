export const familyMembers = [
  { id: 'fam-1', name: 'Ashikur Rahman', relation: 'Self (Head)', age: 38, role: 'Primary earner & business owner', avatar: 'AR', color: '#123d32' },
  { id: 'fam-2', name: 'Farah Khan', relation: 'Spouse', age: 35, role: 'Homemaker · part-time consultant', avatar: 'FK', color: '#6e2635' },
  { id: 'fam-3', name: 'Imran Rahman', relation: 'Son', age: 12, role: 'Student — class 7', avatar: 'IR', color: '#c5a15b' },
  { id: 'fam-4', name: 'Ayesha Rahman', relation: 'Daughter', age: 9, role: 'Student — class 4', avatar: 'AR', color: '#3d5a80' },
  { id: 'fam-5', name: 'Salim Khan', relation: 'Father', age: 66, role: 'Pensioner · family advisor', avatar: 'SK', color: '#9a6b1f' },
]

export const familyActivity = [
  { id: 'fa-1', memberId: 'fam-1', text: 'Added expense — Family dinner, Heritage', amount: -3200, time: '2026-12-16' },
  { id: 'fa-2', memberId: 'fam-1', text: 'Business drawing recorded', amount: 140000, time: '2026-12-05' },
  { id: 'fa-3', memberId: 'fam-2', text: 'Groceries — More Supermarket', amount: -7400, time: '2026-12-04' },
  { id: 'fa-4', memberId: 'fam-3', text: 'Tuition fee — maths batch', amount: -6000, time: '2026-09-16' },
  { id: 'fa-5', memberId: 'fam-1', text: 'Goal contribution — Emergency Fund', amount: 25000, time: '2026-12-10' },
  { id: 'fa-6', memberId: 'fam-5', text: 'Pension credited', amount: 42000, time: '2026-12-01' },
]

export const familyBudgets = [
  { id: 'fb-1', category: 'Household & Groceries', limit: 25000 },
  { id: 'fb-2', category: 'Children — Education & Activities', limit: 15000 },
  { id: 'fb-3', category: 'Family Health', limit: 8000 },
  { id: 'fb-4', category: 'Family Entertainment', limit: 6000 },
]

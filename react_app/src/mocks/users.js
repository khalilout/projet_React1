export const mockUsers = [
  {
    id: '1',
    username: 'ansata',
    fullName: 'Ansata',
    password: 'password123',
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    username: 'fatou',
    fullName: 'Fatou Diop',
    password: 'password123',
    createdAt: '2024-01-20T14:30:00Z'
  },
  {
    id: '3',
    username: 'amadou',
    fullName: 'Amadou Diallo',
    password: 'password123',
    createdAt: '2024-02-01T09:15:00Z'
  },
  {
    id: '4',
    username: 'mouhamed',
    fullName: 'Mouhamed Sy',
    password: 'password123',
    createdAt: '2024-02-10T16:45:00Z'
  },
  {
    id: '5',
    username: 'test',
    fullName: 'Test User',
    password: 'password123',
    createdAt: '2024-02-15T11:20:00Z'
  }
];

export const mockFriendships = [
  { userId: '1', friendId: '2', status: 'accepted', createdAt: '2024-01-25T10:00:00Z' },
  { userId: '1', friendId: '3', status: 'accepted', createdAt: '2024-02-05T14:30:00Z' },
  { userId: '1', friendId: '4', status: 'pending', createdAt: '2024-02-20T09:15:00Z' },
  { userId: '2', friendId: '3', status: 'accepted', createdAt: '2024-02-08T16:45:00Z' },
  { userId: '2', friendId: '5', status: 'accepted', createdAt: '2024-02-18T11:20:00Z' }
];

export const mockBlockedUsers = [
  { userId: '1', blockedUserId: '5' }
];
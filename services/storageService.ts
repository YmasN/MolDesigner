
import { User, Project, FeedbackEntry } from '../types';

const STORAGE_KEY_USERS = 'chemivoice_users';
const STORAGE_KEY_FEEDBACK = 'chemivoice_feedback';

export const saveUser = (user: User) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index > -1) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
};

export const getUsers = (): User[] => {
  const data = localStorage.getItem(STORAGE_KEY_USERS);
  return data ? JSON.parse(data) : [];
};

export const submitFeedback = (feedback: FeedbackEntry) => {
  const existing = getFeedback();
  existing.push(feedback);
  localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify(existing));
};

export const getFeedback = (): FeedbackEntry[] => {
  const data = localStorage.getItem(STORAGE_KEY_FEEDBACK);
  return data ? JSON.parse(data) : [];
};

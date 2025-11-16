import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc, 
  doc
} from 'firebase/firestore';
import { db } from '../config/firebase';

// USER FUNCTIONS
export const addUser = async (userData) => {
  try {
    const docRef = await addDoc(collection(db, 'users'), {
      ...userData,
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, ...userData };
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
};

export const getUserByEmail = async (email) => {
  try {
    const q = query(collection(db, 'users'), where('email', '==', email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
};

export const updateUserFriends = async (userId, friends) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { friends });
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

// RECIPE FUNCTIONS
export const addRecipe = async (recipeData) => {
  try {
    const docRef = await addDoc(collection(db, 'recipes'), {
      ...recipeData,
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, ...recipeData };
  } catch (error) {
    console.error('Error adding recipe:', error);
    throw error;
  }
};

export const getRecipes = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'recipes'));
    const recipes = [];
    querySnapshot.forEach((doc) => {
      recipes.push({ id: doc.id, ...doc.data() });
    });
    return recipes;
  } catch (error) {
    console.error('Error getting recipes:', error);
    throw error;
  }
};
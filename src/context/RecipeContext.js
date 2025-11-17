import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addRecipe, getRecipes } from '../services/database';

const RecipeContext = createContext();

export const useRecipe = () => useContext(RecipeContext);

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load recipes on app start
  useEffect(() => {
    loadRecipes();
  }, []);
// Add recipe statistics
const getRecipeStats = () => {
  return {
    totalRecipes: recipes.length,
    publicRecipes: recipes.filter(r => r.audience === 'public').length,
    privateRecipes: recipes.filter(r => r.audience === 'private').length,
    friendsRecipes: recipes.filter(r => r.audience === 'friends').length
  };
};

// Add user recipe count
const getUserRecipeCount = (userId) => {
  return recipes.filter(recipe => recipe.userId === userId).length;
};
  const loadRecipes = async () => {
    setLoading(true);
    try {
      // Try Firebase first
      try {
        const firebaseRecipes = await getRecipes();
        if (firebaseRecipes.length > 0) {
          setRecipes(firebaseRecipes);
          await AsyncStorage.setItem('recipes', JSON.stringify(firebaseRecipes));
          console.log('Recipes loaded from Firebase');
          return;
        }
      } catch (firebaseError) {
        console.log('Firebase load failed, trying local storage:', firebaseError);
      }

      // Fallback to local storage
      const storedRecipes = await AsyncStorage.getItem('recipes');
      if (storedRecipes) {
        setRecipes(JSON.parse(storedRecipes));
      } else {
        // Load demo recipes if nothing in storage
        const demoRecipes = [
          {
            id: '1',
            title: 'Fluffy Pancakes',
            description: 'Light and fluffy homemade pancakes perfect for breakfast',
            ingredients: '1 cup all-purpose flour\n2 tablespoons sugar\n2 teaspoons baking powder\n1/2 teaspoon salt\n1 cup milk\n1 large egg\n2 tablespoons melted butter',
            instructions: 'Mix dry ingredients in a bowl. In another bowl, whisk milk, egg, and melted butter. Combine wet and dry ingredients. Heat a griddle over medium heat. Pour 1/4 cup batter for each pancake. Cook until bubbles form, then flip and cook until golden brown.',
            prepTime: 10,
            cookTime: 15,
            audience: 'public',
            userId: 'demo1',
            userName: 'Chef Maria'
          }
        ];
        setRecipes(demoRecipes);
        await AsyncStorage.setItem('recipes', JSON.stringify(demoRecipes));
      }

    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRecipe = async (recipeData) => {
    setLoading(true);
    try {
      // Try Firebase first
      try {
        const firebaseRecipe = await addRecipe(recipeData);
        console.log('Recipe added to Firebase:', firebaseRecipe);
      } catch (firebaseError) {
        console.log('Firebase add failed, using local storage:', firebaseError);
      }

      // Always save to local storage
      const newRecipe = {
        ...recipeData,
        id: Date.now().toString()
      };
  return (
  <RecipeContext.Provider value={{ 
    recipes, 
    addRecipe, 
    getVisibleRecipes, 
    loadRecipes,
    loading,
    getRecipeStats,      // ADD THIS
    getUserRecipeCount   // ADD THIS
  }}>
    {children}
  </RecipeContext.Provider>
);    
      const updatedRecipes = [...recipes, newRecipe];
      setRecipes(updatedRecipes);
      await AsyncStorage.setItem('recipes', JSON.stringify(updatedRecipes));
      return newRecipe;

    } catch (error) {
      console.error('Error adding recipe:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getVisibleRecipes = (currentUser) => {
    if (!currentUser) return [];
    
    return recipes.filter(recipe => {
      if (recipe.audience === 'public') return true;
      if (recipe.audience === 'private' && recipe.userId === currentUser.id) return true;
      if (recipe.audience === 'friends' && 
          (recipe.userId === currentUser.id || currentUser.friends.includes(recipe.userEmail))) {
        return true;
      }
      return false;
    });
  };

  return (
    <RecipeContext.Provider value={{ 
      recipes, 
      addRecipe, 
      getVisibleRecipes, 
      loadRecipes,
      loading 
    }}>
      {children}
    </RecipeContext.Provider>
  );
};

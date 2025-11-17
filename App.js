import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider } from './src/context/AuthContext';
import { RecipeProvider } from './src/context/RecipeContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import RecipeDetailScreen from './src/screens/RecipeDetailScreen';
import AddRecipeScreen from './src/screens/AddRecipeScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import { addUser, getUserByEmail, updateUserFriends, addRecipe, getRecipes } from './src/services/database';

const Stack = createStackNavigator();

// Temporary screens to avoid import errors - YOUR TEAM WILL CREATE THESE
const TempHomeScreen = () => null;
const TempLoginScreen = () => null;
const TempRegisterScreen = () => null;
const TempRecipeDetailScreen = () => null;
const TempAddRecipeScreen = () => null;
const TempProfileScreen = () => null;

// Use this TEMPORARY App.js that works immediately
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="MainApp">
        <Stack.Screen name="MainApp" component={MainApp} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// MAIN APP WITH ALL FEATURES (Combined version)
import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import * as Speech from 'expo-speech';

function MainApp({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [user, setUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [newRecipe, setNewRecipe] = useState({
    title: '', description: '', ingredients: '', instructions: '', prepTime: '', cookTime: '', audience: 'public'
  });

  // Demo recipes with VOICE SUPPORT
  useEffect(() => {
    // Add voice repeat feature
const [lastSpokenRecipe, setLastSpokenRecipe] = useState(null);

const repeatLastRecipe = () => {
  if (lastSpokenRecipe) {
    speakRecipe(lastSpokenRecipe);
    Alert.alert('Voice', 'Repeating last recipe');
  } else {
    Alert.alert('Voice', 'No recipe to repeat');
  }
};

// Update speakRecipe function to remember last recipe:
const speakRecipe = (recipe) => {
  setLastSpokenRecipe(recipe);
  const text = `Recipe: ${recipe.title}. ${recipe.description}. Ingredients: ${recipe.ingredients}. Instructions: ${recipe.instructions}`;
  Speech.speak(text, { language: 'en', pitch: 1.0, rate: 0.8 });
};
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
      },
      {
        id: '2', 
        title: 'Chocolate Cake',
        description: 'Rich and moist chocolate cake that melts in your mouth',
        ingredients: '2 cups all-purpose flour\n1 cup cocoa powder\n1.5 cups sugar\n3 large eggs\n1 cup milk\n1/2 cup vegetable oil\n2 teaspoons vanilla extract',
        instructions: 'Preheat oven to 350°F. Grease two 9-inch cake pans. Mix flour, cocoa, and sugar in a large bowl. Add eggs, milk, oil, and vanilla. Beat until smooth. Pour into pans and bake for 30-35 minutes. Let cool before frosting.',
        prepTime: 20,
        cookTime: 35,
        audience: 'public',
        userId: 'demo2',
        userName: 'Baker John'
      }
    ];
    setRecipes(demoRecipes);
  }, []);

  // VOICE FUNCTIONALITY
  const speakRecipe = (recipe) => {
    const text = `Recipe: ${recipe.title}. Description: ${recipe.description}. Preparation time: ${recipe.prepTime} minutes. Cooking time: ${recipe.cookTime} minutes. Ingredients: ${recipe.ingredients}. Instructions: ${recipe.instructions}`;
    
    Speech.speak(text, {
      language: 'en',
      pitch: 1.0,
      rate: 0.8,
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
  };

  const handleAuth = () => {
    if (isLogin) {
      // Login
      const foundUser = users.find(u => u.email === email && u.password === password);
      if (foundUser) {
        setUser(foundUser);
        Alert.alert('Success', `Welcome back ${foundUser.name}!`);
      } else {
        Alert.alert('Error', 'Invalid credentials');
      }
    } else {
      // Register
      if (!name || !email || !password) {
        Alert.alert('Error', 'Please fill all fields');
        return;
      }
      const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        friends: []
      };
      setUsers([...users, newUser]);
      setUser(newUser);
      Alert.alert('Success', `Welcome ${name}!`);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setEmail('');
    setPassword('');
    setName('');
    setActiveTab('home');
    Speech.stop();
  };

  const addFriend = () => {
    if (!friendEmail) {
      Alert.alert('Error', 'Please enter friend email');
      return;
    }
    if (friendEmail === user.email) {
      Alert.alert('Error', 'Cannot add yourself as friend');
      return;
    }
    const friendExists = users.find(u => u.email === friendEmail);
    if (!friendExists) {
      Alert.alert('Error', 'User not found');
      return;
    }
    
    const updatedUser = {
      ...user,
      friends: [...user.friends, friendEmail]
    };
    setUser(updatedUser);
    setUsers(users.map(u => u.id === user.id ? updatedUser : u));
    Alert.alert('Success', `Added ${friendEmail} as friend!`);
    setFriendEmail('');
  };

  const addRecipe = () => {
    if (!newRecipe.title || !newRecipe.description || !newRecipe.ingredients || !newRecipe.instructions) {
      Alert.alert('Error', 'Please fill all recipe fields');
      return;
    }

    const recipe = {
      id: Date.now().toString(),
      title: newRecipe.title,
      description: newRecipe.description,
      ingredients: newRecipe.ingredients,
      instructions: newRecipe.instructions,
      prepTime: parseInt(newRecipe.prepTime) || 0,
      cookTime: parseInt(newRecipe.cookTime) || 0,
      audience: newRecipe.audience,
      userId: user.id,
      userName: user.name
    };
    
    setRecipes([...recipes, recipe]);
    setNewRecipe({ title: '', description: '', ingredients: '', instructions: '', prepTime: '', cookTime: '', audience: 'public' });
    Alert.alert('Success', 'Recipe added successfully!');
    setActiveTab('home');
  };

  const filteredRecipes = recipes.filter(recipe => 
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.ingredients.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Login Screen
  if (!user) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>RecipeVoiceApp</Text>
        <Text style={styles.subtitle}>{isLogin ? 'Login' : 'Register'}</Text>
        
        {!isLogin && (
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
          />
        )}
        
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity style={styles.button} onPress={handleAuth}>
          <Text style={styles.buttonText}>{isLogin ? 'Login' : 'Register'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
          <Text style={styles.switchText}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.repeatButton} onPress={repeatLastRecipe}>
  <Text>🔁 Repeat</Text>
</TouchableOpacity>

        <View style={styles.features}>
          <Text style={styles.featuresTitle}>🎤 Voice-Guided Cooking</Text>
          <Text style={styles.featuresTitle}>👥 Share with Friends</Text>
          <Text style={styles.featuresTitle}>🌍 Public/Private Recipes</Text>
        </View>
      </ScrollView>
    );
  }

  // Main App
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RecipeVoiceApp</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutButton}>Logout ({user.name})</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'home' && styles.activeTab]} 
          onPress={() => setActiveTab('home')}
        >
          <Text>🍳 Recipes</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'friends' && styles.activeTab]} 
          onPress={() => setActiveTab('friends')}
        >
          <Text>👥 Friends</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'add' && styles.activeTab]} 
          onPress={() => setActiveTab('add')}
        >
          <Text>➕ Add Recipe</Text>
        </TouchableOpacity>
      </View>

      {/* Home Tab - Recipes with VOICE */}
      {activeTab === 'home' && (
        <View style={styles.tabContent}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search recipes by title, ingredients..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.searchButton} onPress={() => setSearchQuery('')}>
              <Text style={styles.searchButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Available Recipes ({filteredRecipes.length})</Text>
          
          <FlatList
            data={filteredRecipes}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.recipeCard}>
                <Text style={styles.recipeTitle}>{item.title}</Text>
                <Text style={styles.recipeAuthor}>By {item.userName}</Text>
                <Text style={styles.recipeDescription}>{item.description}</Text>
                <Text style={styles.recipeTime}>⏱️ Prep: {item.prepTime}m | Cook: {item.cookTime}m</Text>
                <Text style={styles.recipeAudience}>👁️ {item.audience.toUpperCase()}</Text>
                
                {/* VOICE CONTROLS */}
                <View style={styles.recipeActions}>
                  <TouchableOpacity style={styles.voiceButton} onPress={() => speakRecipe(item)}>
                    <Text style={styles.voiceButtonText}>🎤 Listen</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.stopButton} onPress={stopSpeaking}>
                    <Text style={styles.stopButtonText}>⏹️ Stop</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.viewButton} onPress={() => navigation.navigate('RecipeDetail', { recipe: item })}>
                    <Text>📖 View Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <View style={styles.tabContent}>
          <Text style={styles.sectionTitle}>Add Friend</Text>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Friend's email address"
              value={friendEmail}
              onChangeText={setFriendEmail}
              keyboardType="email-address"
            />
            <TouchableOpacity style={styles.searchButton} onPress={addFriend}>
              <Text style={styles.searchButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>My Friends ({user.friends.length})</Text>
          {user.friends.length > 0 ? (
            user.friends.map((friend, index) => (
              <View key={index} style={styles.friendCard}>
                <Text>👤 {friend}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noData}>No friends yet. Add some friends to share recipes with!</Text>
          )}
        </View>
      )}

      {/* Add Recipe Tab - COMPLETE FORM */}
      {activeTab === 'add' && (
        <ScrollView style={styles.tabContent}>
          <Text style={styles.sectionTitle}>Add New Recipe</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Recipe Title"
            value={newRecipe.title}
            onChangeText={(text) => setNewRecipe({...newRecipe, title: text})}
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            value={newRecipe.description}
            onChangeText={(text) => setNewRecipe({...newRecipe, description: text})}
            multiline
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ingredients (one per line)"
            value={newRecipe.ingredients}
            onChangeText={(text) => setNewRecipe({...newRecipe, ingredients: text})}
            multiline
          />
          
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Instructions (step by step)"
            value={newRecipe.instructions}
            onChangeText={(text) => setNewRecipe({...newRecipe, instructions: text})}
            multiline
          />
          
          <View style={styles.timeContainer}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Prep Time (mins)"
              value={newRecipe.prepTime}
              onChangeText={(text) => setNewRecipe({...newRecipe, prepTime: text})}
              keyboardType="numeric"
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Cook Time (mins)"
              value={newRecipe.cookTime}
              onChangeText={(text) => setNewRecipe({...newRecipe, cookTime: text})}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.sectionTitle}>Sharing Options</Text>
          <View style={styles.audienceOptions}>
            <TouchableOpacity 
              style={[styles.audienceOption, newRecipe.audience === 'public' && styles.selectedAudience]}
              onPress={() => setNewRecipe({...newRecipe, audience: 'public'})}
            >
              <Text>🌍 Public - Anyone can see</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.audienceOption, newRecipe.audience === 'friends' && styles.selectedAudience]}
              onPress={() => setNewRecipe({...newRecipe, audience: 'friends'})}
            >
              <Text>👥 Friends Only - Only friends can see</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.audienceOption, newRecipe.audience === 'private' && styles.selectedAudience]}
              onPress={() => setNewRecipe({...newRecipe, audience: 'private'})}
            >
              <Text>🔒 Private - Only you can see</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={addRecipe}>
            <Text style={styles.buttonText}>Add Recipe</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  logoutButton: {
    color: '#2196F3',
    fontWeight: 'bold'
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'white'
  },
  tab: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent'
  },
  activeTab: {
    borderBottomColor: '#2196F3'
  },
  tabContent: {
    flex: 1,
    padding: 15
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 15
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'white',
    padding: 10,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: '#ddd'
  },
  searchButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: 'center'
  },
  searchButtonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10
  },
  recipeCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5
  },
  recipeAuthor: {
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 5
  },
  recipeDescription: {
    marginBottom: 5
  },
  recipeTime: {
    color: '#888',
    fontSize: 12,
    marginBottom: 5
  },
  recipeAudience: {
    color: '#888',
    fontSize: 12,
    marginBottom: 10
  },
  recipeActions: {
    flexDirection: 'row',
    gap: 10
  },
  voiceButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 5
  },
  voiceButtonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  stopButton: {
    backgroundColor: '#f44336',
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 5
  },
  stopButtonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  viewButton: {
    backgroundColor: '#f0f0f0',
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 5
  },
  friendCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  noData: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 20
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  halfInput: {
    flex: 0.48
  },
  audienceOptions: {
    gap: 10,
    marginBottom: 20
  },
  audienceOption: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  selectedAudience: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3'
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  switchText: {
    color: '#2196F3',
    textAlign: 'center',
    marginBottom: 30
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 50,
    marginBottom: 10,
    color: '#333'
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666'
  },
  features: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 20
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center'
  }
  
  repeatButton: {
  backgroundColor: '#FF9800',
  padding: 8,
  paddingHorizontal: 12,
  borderRadius: 5
}
});
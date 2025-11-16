import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Card, Button, Text, Searchbar, FAB, Menu, Divider } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useRecipe } from '../context/RecipeContext';
import * as Speech from 'expo-speech';

const HomeScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { recipes, getVisibleRecipes, loadRecipes } = useRecipe();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [audienceFilter, setAudienceFilter] = useState('all');

  useEffect(() => {
    loadRecipes();
  }, []);

  useEffect(() => {
    const visibleRecipes = getVisibleRecipes(user);
    let filtered = visibleRecipes;

    if (searchQuery) {
      filtered = filtered.filter(recipe =>
        recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (audienceFilter !== 'all') {
      filtered = filtered.filter(recipe => recipe.audience === audienceFilter);
    }

    setFilteredRecipes(filtered);
  }, [recipes, searchQuery, audienceFilter, user]);

  const speakRecipe = (recipe) => {
    const text = `${recipe.title}. ${recipe.description}. Ingredients: ${recipe.ingredients}. Instructions: ${recipe.instructions}`;
    Speech.speak(text, {
      language: 'en',
      pitch: 1.0,
      rate: 0.8,
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
  };

  const renderRecipeItem = ({ item }) => (
    <Card style={styles.recipeCard} onPress={() => navigation.navigate('RecipeDetail', { recipe: item })}>
      <Card.Content>
        <Text variant="titleLarge">{item.title}</Text>
        <Text variant="bodyMedium" style={styles.author}>By {item.userName}</Text>
        <Text variant="bodyMedium" style={styles.audience}>Audience: {item.audience}</Text>
        <Text variant="bodyMedium" numberOfLines={2}>{item.description}</Text>
        <Text variant="bodySmall" style={styles.time}>Prep: {item.prepTime} mins | Cook: {item.cookTime} mins</Text>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => speakRecipe(item)}>Listen</Button>
        <Button onPress={stopSpeaking}>Stop</Button>
        <Button onPress={() => navigation.navigate('RecipeDetail', { recipe: item })}>
          View Details
        </Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Recipe App</Text>
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <Button onPress={() => setMenuVisible(true)} mode="contained">
              Welcome, {user?.name}
            </Button>
          }>
          <Menu.Item onPress={() => navigation.navigate('Profile')} title="Profile" />
          <Menu.Item onPress={() => { logout(); navigation.replace('Login'); }} title="Logout" />
        </Menu>
      </View>

      <Searchbar
        placeholder="Search recipes..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.search}
      />

      <View style={styles.filterContainer}>
        <Text>Filter by audience: </Text>
        <Button mode={audienceFilter === 'all' ? 'contained' : 'outlined'} onPress={() => setAudienceFilter('all')}>
          All
        </Button>
        <Button mode={audienceFilter === 'public' ? 'contained' : 'outlined'} onPress={() => setAudienceFilter('public')}>
          Public
        </Button>
        <Button mode={audienceFilter === 'friends' ? 'contained' : 'outlined'} onPress={() => setAudienceFilter('friends')}>
          Friends
        </Button>
        <Button mode={audienceFilter === 'private' ? 'contained' : 'outlined'} onPress={() => setAudienceFilter('private')}>
          Private
        </Button>
      </View>

      <FlatList
        data={filteredRecipes}
        renderItem={renderRecipeItem}
        keyExtractor={item => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddRecipe')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  title: {
    fontWeight: 'bold'
  },
  search: {
    marginBottom: 10
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 10,
    gap: 5
  },
  list: {
    flex: 1
  },
  listContent: {
    paddingBottom: 80
  },
  recipeCard: {
    marginBottom: 10
  },
  author: {
    color: '#666',
    fontStyle: 'italic'
  },
  audience: {
    color: '#888',
    fontSize: 12
  },
  time: {
    color: '#666',
    marginTop: 5
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  }
});

export default HomeScreen;
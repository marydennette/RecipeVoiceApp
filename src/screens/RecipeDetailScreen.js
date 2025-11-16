import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button, Divider } from 'react-native-paper';
import * as Speech from 'expo-speech';

const RecipeDetailScreen = ({ route }) => {
  const { recipe } = route.params;

  const speakRecipe = () => {
    const text = `
      Recipe: ${recipe.title}. 
      Description: ${recipe.description}. 
      Preparation time: ${recipe.prepTime} minutes. 
      Cooking time: ${recipe.cookTime} minutes.
      Ingredients: ${recipe.ingredients}. 
      Instructions: ${recipe.instructions}
    `;
    
    Speech.speak(text, {
      language: 'en',
      pitch: 1.0,
      rate: 0.8,
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Card.Content>
          <Text variant="headlineMedium" style={styles.title}>{recipe.title}</Text>
          <Text variant="bodyMedium" style={styles.author}>By {recipe.userName}</Text>
          <Text variant="bodySmall" style={styles.audience}>Audience: {recipe.audience}</Text>
          
          <Divider style={styles.divider} />
          
          <Text variant="bodyLarge" style={styles.description}>{recipe.description}</Text>
          
          <View style={styles.timeContainer}>
            <Text variant="bodyMedium">Prep Time: {recipe.prepTime} mins</Text>
            <Text variant="bodyMedium">Cook Time: {recipe.cookTime} mins</Text>
          </View>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>Ingredients</Text>
          <Text variant="bodyMedium" style={styles.content}>{recipe.ingredients}</Text>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>Instructions</Text>
          <Text variant="bodyMedium" style={styles.content}>{recipe.instructions}</Text>
        </Card.Content>
        
        <Card.Actions style={styles.actions}>
          <Button mode="contained" onPress={speakRecipe} style={styles.button}>
            Listen to Recipe
          </Button>
          <Button mode="outlined" onPress={stopSpeaking} style={styles.button}>
            Stop
          </Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 5
  },
  author: {
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 5
  },
  audience: {
    color: '#888',
    fontSize: 12,
    marginBottom: 10
  },
  description: {
    marginBottom: 15,
    lineHeight: 22
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 10
  },
  content: {
    lineHeight: 24,
    fontSize: 16
  },
  divider: {
    marginVertical: 15
  },
  actions: {
    justifyContent: 'center',
    marginTop: 20
  },
  button: {
    marginHorizontal: 5
  }
});

export default RecipeDetailScreen;
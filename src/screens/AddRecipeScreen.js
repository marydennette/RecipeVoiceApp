import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Card, RadioButton, HelperText } from 'react-native-paper';
import { useRecipe } from '../context/RecipeContext';
import { useAuth } from '../context/AuthContext';

const AddRecipeScreen = ({ navigation }) => {
  const { addRecipe } = useRecipe();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [cookTime, setCookTime] = useState('');
  const [audience, setAudience] = useState('public');

  const handleSubmit = async () => {
    if (!title || !description || !ingredients || !instructions || !prepTime || !cookTime) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const recipe = {
      title,
      description,
      ingredients,
      instructions,
      prepTime: parseInt(prepTime),
      cookTime: parseInt(cookTime),
      audience,
      userEmail: user.email
    };

    await addRecipe(recipe);
    Alert.alert('Success', 'Recipe added successfully!');
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Card.Title title="Add New Recipe" />
        <Card.Content>
          <TextInput
            label="Recipe Title"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          
          <TextInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            style={styles.input}
          />
          
          <TextInput
            label="Ingredients (one per line)"
            value={ingredients}
            onChangeText={setIngredients}
            multiline
            numberOfLines={4}
            style={styles.input}
            placeholder="1 cup flour&#10;2 eggs&#10;1 tsp salt"
          />
          
          <TextInput
            label="Instructions (step by step)"
            value={instructions}
            onChangeText={setInstructions}
            multiline
            numberOfLines={6}
            style={styles.input}
            placeholder="Step 1: Mix dry ingredients&#10;Step 2: Add wet ingredients..."
          />
          
          <View style={styles.timeContainer}>
            <TextInput
              label="Prep Time (mins)"
              value={prepTime}
              onChangeText={setPrepTime}
              style={[styles.input, styles.halfInput]}
              keyboardType="numeric"
            />
            <TextInput
              label="Cook Time (mins)"
              value={cookTime}
              onChangeText={setCookTime}
              style={[styles.input, styles.halfInput]}
              keyboardType="numeric"
            />
          </View>

          <Text variant="titleSmall" style={styles.audienceTitle}>Audience</Text>
          <RadioButton.Group onValueChange={setAudience} value={audience}>
            <View style={styles.radioOption}>
              <RadioButton value="public" />
              <Text>Public - Anyone can see</Text>
            </View>
            <View style={styles.radioOption}>
              <RadioButton value="friends" />
              <Text>Friends Only - Only your friends can see</Text>
            </View>
            <View style={styles.radioOption}>
              <RadioButton value="private" />
              <Text>Private - Only you can see</Text>
            </View>
          </RadioButton.Group>

          <Button mode="contained" onPress={handleSubmit} style={styles.button}>
            Add Recipe
          </Button>
        </Card.Content>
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
  input: {
    marginBottom: 10
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  halfInput: {
    flex: 0.48
  },
  audienceTitle: {
    marginTop: 10,
    marginBottom: 5
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5
  },
  button: {
    marginTop: 20
  }
});

export default AddRecipeScreen;
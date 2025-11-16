import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, TextInput, List } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useRecipe } from '../context/RecipeContext';

const ProfileScreen = () => {
  const { user, addFriend, users } = useAuth();
  const { recipes } = useRecipe();
  const [friendEmail, setFriendEmail] = useState('');
  const [userRecipes, setUserRecipes] = useState([]);

  React.useEffect(() => {
    if (user) {
      const userRecipesList = recipes.filter(recipe => recipe.userId === user.id);
      setUserRecipes(userRecipesList);
    }
  }, [recipes, user]);

  const handleAddFriend = () => {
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

    addFriend(friendEmail);
    Alert.alert('Success', 'Friend added successfully!');
    setFriendEmail('');
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineMedium" style={styles.title}>Profile</Text>
          <Text variant="titleLarge">Name: {user?.name}</Text>
          <Text variant="bodyLarge">Email: {user?.email}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.sectionTitle}>Add Friend</Text>
          <TextInput
            label="Friend's Email"
            value={friendEmail}
            onChangeText={setFriendEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Button mode="contained" onPress={handleAddFriend} style={styles.button}>
            Add Friend
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.sectionTitle}>My Friends</Text>
          {user?.friends && user.friends.length > 0 ? (
            user.friends.map((friendEmail, index) => (
              <List.Item
                key={index}
                title={friendEmail}
                left={props => <List.Icon {...props} icon="account" />}
              />
            ))
          ) : (
            <Text>No friends added yet</Text>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.sectionTitle}>My Recipes</Text>
          <Text variant="bodyLarge">Total Recipes: {userRecipes.length}</Text>
          {userRecipes.slice(0, 5).map(recipe => (
            <List.Item
              key={recipe.id}
              title={recipe.title}
              description={`Audience: ${recipe.audience}`}
              left={props => <List.Icon {...props} icon="book" />}
            />
          ))}
          {userRecipes.length > 5 && (
            <Text style={styles.moreText}>... and {userRecipes.length - 5} more</Text>
          )}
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
  card: {
    marginBottom: 15
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 10
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10
  },
  input: {
    marginBottom: 10
  },
  button: {
    marginTop: 5
  },
  moreText: {
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10
  }
});

export default ProfileScreen;
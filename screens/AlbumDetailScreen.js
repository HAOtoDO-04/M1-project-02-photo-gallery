import { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, Platform } from 'react-native';
import PhotoCard from '../components/PhotoCard';
import PhotoStorage from '../utils/PhotoStorage';

// Cross-platform alert utility
const showAlert = (title, message, buttons = [{ text: 'OK' }]) => {
  if (Platform.OS === 'web') {
    const result = window.confirm(`${title}\n\n${message}`);
    const okButton = buttons.find(b => b.text === 'OK' || b.style !== 'cancel');
    const cancelButton = buttons.find(b => b.style === 'cancel');
    if (result && okButton?.onPress) okButton.onPress();
    if (!result && cancelButton?.onPress) cancelButton.onPress();
  } else {
    Alert.alert(title, message, buttons);
  }
};

export default function AlbumDetailScreen({ navigation, route }) {
  const { album } = route.params;
  const [albumPhotos, setAlbumPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load photos on mount/focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAlbumPhotos();
    });
    return unsubscribe;
  }, [navigation]);

  const loadAlbumPhotos = async () => {
    try {
      setLoading(true);
      const allPhotos = await PhotoStorage.loadPhotos();
      const filteredPhotos = allPhotos.filter(p => p.albumId === album.id);
      setAlbumPhotos(filteredPhotos);
    } catch (error) {
      console.error('Error loading album photos:', error);
      showAlert('Error', 'Failed to load photos for this album');
    } finally {
      setLoading(false);
    }
  };

  // View photo detail screen
  const viewPhotoDetail = (photo) => {
    navigation.navigate('Detail', { photo });
  };

  // Remove photo from album (dissociate rather than delete completely)
  const removePhotoFromAlbum = async (photoId) => {
    showAlert(
      'Remove Photo',
      'Are you sure you want to remove this photo from this album? It will still be available in the main Gallery.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              // Load latest photos from storage first
              const allPhotos = await PhotoStorage.loadPhotos();
              
              // Set albumId to null for the target photo
              const updatedPhotos = allPhotos.map(p => 
                p.id === photoId ? { ...p, albumId: null } : p
              );
              
              await PhotoStorage.savePhotos(updatedPhotos);
              
              // Update local state by filtering it out
              setAlbumPhotos(prev => prev.filter(p => p.id !== photoId));
            } catch (error) {
              console.error('Error removing photo from album:', error);
              showAlert('Error', 'Failed to remove photo');
            }
          }
        }
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>📷</Text>
      <Text style={styles.emptyText}>No photos in this album</Text>
      <Text style={styles.emptySubtext}>
        Go to the Camera tab, take or pick a photo, and select this album to add it!
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading album...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{album.name}</Text>
        <Text style={styles.photoCount}>
          {albumPhotos.length} {albumPhotos.length === 1 ? 'photo' : 'photos'}
        </Text>
      </View>

      <FlatList
        data={albumPhotos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PhotoCard
            photo={item}
            onPress={() => viewPhotoDetail(item)}
            onDelete={() => removePhotoFromAlbum(item.id)}
          />
        )}
        numColumns={2}
        contentContainerStyle={albumPhotos.length === 0 ? styles.emptyList : styles.gridContent}
        ListEmptyComponent={renderEmptyState}
        columnWrapperStyle={albumPhotos.length > 0 ? styles.row : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  photoCount: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  gridContent: {
    padding: 8,
  },
  row: {
    justifyContent: 'space-between',
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

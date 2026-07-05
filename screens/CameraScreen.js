// Project 02: Photo Gallery - Camera Screen
// Integrates Activity 04: Camera Snap pattern

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ActionButton from '../components/ActionButton';
import PhotoStorage from '../utils/PhotoStorage';

// Cross-platform alert utility (works on web, iOS, and Android)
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

export default function CameraScreen({ navigation }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [caption, setCaption] = useState('');
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAlbums();
    });
    return unsubscribe;
  }, [navigation]);

  const loadAlbums = async () => {
    try {
      const savedAlbums = await PhotoStorage.loadAlbums();
      setAlbums(savedAlbums || []);
    } catch (error) {
      console.error('Error loading albums in camera screen:', error);
    }
  };

  // ==================================================================
  // TODO #1: Request Camera Permission (from Activity 04)
  // ==================================================================
  // LEARNING GOAL: Handle device permissions properly
  //
  // REQUIREMENTS:
  // 1. Use ImagePicker.requestCameraPermissionsAsync()
  // 2. Check if status is 'granted'
  // 3. Show alert if denied
  // 4. Return boolean result
  //
  // HINTS:
  // - Copy pattern from Activity 04's requestCameraPermission
  // - Always wrap in try-catch
  //
  const requestCameraPermission = async () => {
    try {
      // TODO: Implement permission request
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        showAlert(
          'Permission Needed',
          'Camera permission is required to take photos. Please enable it in your device settings.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  // ==================================================================
  // TODO #2: Launch Camera (from Activity 04)
  // ==================================================================
  // LEARNING GOAL: Use expo-image-picker to capture photos
  //
  // REQUIREMENTS:
  // 1. Check permission first
  // 2. Use ImagePicker.launchCameraAsync() with options
  // 3. Handle result and canceled state
  // 4. Update selectedImage state with URI
  //
  // HINTS:
  // - Use Activity 04's handleTakePhoto as reference
  // - Options: mediaTypes, allowsEditing, aspect, quality
  // - Check !result.canceled before accessing assets
  //
  const handleTakePhoto = async () => {
    try {
      // TODO: Implement camera launch
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) return;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      showAlert('Error', 'Failed to open camera. Please try again.');
    }
  };

  // ==================================================================
  // TODO #3: Choose from Library (from Activity 04)
  // ==================================================================
  // LEARNING GOAL: Access device photo library
  //
  // REQUIREMENTS:
  // 1. Request library permission
  // 2. Use ImagePicker.launchImageLibraryAsync()
  // 3. Same options and result handling as camera
  //
  // HINTS:
  // - Very similar to handleTakePhoto
  // - Use requestMediaLibraryPermissionsAsync instead
  // - Use launchImageLibraryAsync instead of launchCameraAsync
  //
  const handleChoosePhoto = async () => {
    try {
      // TODO: Implement library selection
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        showAlert(
          'Permission Needed',
          'Photo library access is required. Please enable it in your device settings.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Library error:', error);
      showAlert('Error', 'Failed to access photo library.');
    }
  };

  // ==================================================================
  // TODO #4: Save Photo and Navigate to Gallery (Activity 05 pattern)
  // ==================================================================
  // LEARNING GOAL: Pass data between screens using navigation
  //
  // REQUIREMENTS:
  // 1. Validate that an image is selected
  // 2. Navigate to Gallery tab
  // 3. Pass selectedImage URI and caption as params
  // 4. Clear local state after navigation
  //
  // HINTS:
  // - Use navigation.navigate('Gallery', { newPhoto: selectedImage, caption })
  // - Check Activity 05 for parameter passing
  // - Tab navigation uses the tab name, not the stack screen name
  //
  const savePhoto = () => {
    if (!selectedImage) {
      showAlert('No Photo', 'Please take or select a photo first');
      return;
    }

    // TODO: Navigate to Gallery with photo data
    navigation.navigate('Gallery', {
      screen: 'GalleryList',
      params: {
        newPhoto: selectedImage,
        caption: caption.trim(),
        albumId: selectedAlbum ? selectedAlbum.id : null,
      },
    });

    // Clear state
    setSelectedImage(null);
    setCaption('');
    setSelectedAlbum(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Add Photo</Text>
          <Text style={styles.subtitle}>Capture or select a photo for your gallery</Text>
        </View>

        {/* Image Preview */}
        <View style={styles.previewSection}>
          {selectedImage ? (
            <View>
              <Image source={{ uri: selectedImage }} style={styles.previewImage} />
              <ActionButton
                title="Clear"
                onPress={() => setSelectedImage(null)}
                variant="secondary"
              />
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>📷</Text>
              <Text style={styles.placeholderText}>No photo selected</Text>
            </View>
          )}
        </View>

        {/* Caption Input */}
        {selectedImage && (
          <View style={styles.captionSection}>
            <Text style={styles.label}>Add a caption (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="What's this photo about?"
              value={caption}
              onChangeText={setCaption}
              multiline
              maxLength={200}
            />
          </View>
        )}

        {/* Album Selector */}
        {selectedImage && (
          <View style={styles.albumSelectSection}>
            <Text style={styles.label}>Save to Album</Text>
            <TouchableOpacity
              style={styles.selectorButton}
              onPress={() => setShowPicker(true)}
            >
              <Text style={styles.selectorButtonText}>
                {selectedAlbum ? `📁 ${selectedAlbum.name}` : '📷 Main Gallery (None)'}
              </Text>
              <Text style={styles.selectorArrow}>▼</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <ActionButton
            title="📷 Take Photo"
            onPress={handleTakePhoto}
          />
          <ActionButton
            title="🖼️ Choose from Library"
            onPress={handleChoosePhoto}
          />
          {selectedImage && (
            <ActionButton
              title="✓ Save to Gallery"
              onPress={savePhoto}
              variant="primary"
            />
          )}
        </View>

        {/* Help Text */}
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>Tips:</Text>
          <Text style={styles.helpText}>• Physical device required for camera</Text>
          <Text style={styles.helpText}>• Simulator can select from library</Text>
          <Text style={styles.helpText}>• Grant permissions when prompted</Text>
        </View>
      </ScrollView>

      {/* Custom Album Picker Modal */}
      <Modal
        visible={showPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Album</Text>
            
            <ScrollView style={styles.modalScroll}>
              <TouchableOpacity
                style={[
                  styles.albumOption,
                  !selectedAlbum && styles.selectedOption
                ]}
                onPress={() => {
                  setSelectedAlbum(null);
                  setShowPicker(false);
                }}
              >
                <Text style={styles.albumOptionText}>📷 Main Gallery (None)</Text>
              </TouchableOpacity>

              {albums.map((album) => (
                <TouchableOpacity
                  key={album.id}
                  style={[
                    styles.albumOption,
                    selectedAlbum?.id === album.id && styles.selectedOption
                  ]}
                  onPress={() => {
                    setSelectedAlbum(album);
                    setShowPicker(false);
                  }}
                >
                  <Text style={styles.albumOptionText}>📁 {album.name}</Text>
                </TouchableOpacity>
              ))}

              {albums.length === 0 && (
                <Text style={styles.noAlbumsText}>
                  No albums created yet. You can create one on the Albums tab!
                </Text>
              )}
            </ScrollView>

            <ActionButton
              title="Close"
              onPress={() => setShowPicker(false)}
              variant="secondary"
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  previewSection: {
    marginBottom: 20,
  },
  previewImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 12,
  },
  placeholder: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 48,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderStyle: 'dashed',
    minHeight: 300,
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  captionSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 20,
  },
  helpCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#78350f',
    marginBottom: 4,
    lineHeight: 18,
  },
  albumSelectSection: {
    marginBottom: 20,
  },
  selectorButton: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorButtonText: {
    fontSize: 16,
    color: '#333',
  },
  selectorArrow: {
    fontSize: 14,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalScroll: {
    marginBottom: 20,
  },
  albumOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedOption: {
    backgroundColor: '#e6f2ff',
  },
  albumOptionText: {
    fontSize: 16,
    color: '#333',
  },
  noAlbumsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 24,
  },
});

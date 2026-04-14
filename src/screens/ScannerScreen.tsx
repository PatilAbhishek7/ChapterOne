import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
  Linking,
  Platform,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { lookupByISBN } from '../api/openLibrary';
import { searchByISBN } from '../api/googleBooks';
import { addBook } from '../storage/bookStorage';
import { Book, generateId } from '../utils/helpers';

let CameraKit: any = null;
try {
  CameraKit = require('react-native-camera-kit');
} catch (e) {
  // Camera kit not available
}

const ScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [scanning, setScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBarcodeScan = useCallback(
    async (event: any) => {
      if (loading || !scanning) return;

      const code = event?.nativeEvent?.codeStringValue || event?.codeStringValue;
      if (!code) return;

      // Validate ISBN (10 or 13 digits)
      const cleanCode = code.replace(/[^0-9X]/gi, '');
      if (cleanCode.length !== 10 && cleanCode.length !== 13) {
        return; // Not a valid ISBN, keep scanning
      }

      setScanning(false);
      setScannedCode(cleanCode);
      setLoading(true);
      setError(null);

      try {
        // Try Google Books first
        let bookData = await searchByISBN(cleanCode);

        if (bookData) {
          const book: Book = {
            id: generateId(),
            title: bookData.title,
            authors: bookData.authors,
            description: bookData.description,
            coverUrl: bookData.coverUrl,
            isbn: bookData.isbn || cleanCode,
            pageCount: bookData.pageCount || 0,
            pagesRead: 0,
            publisher: bookData.publisher,
            publishedDate: bookData.publishedDate,
            categories: bookData.categories,
            status: 'want-to-read',
            addedAt: new Date().toISOString(),
            finishedAt: null,
            dominantColor: null,
            rating: 0,
          };

          try {
            await addBook(book);
            Alert.alert(
              'Book Found! 📚',
              `"${book.title}" has been added to your library.`,
              [
                {
                  text: 'View Book',
                  onPress: () => navigation.navigate('BookDetail', { book }),
                },
                {
                  text: 'Scan Another',
                  onPress: () => {
                    setScanning(true);
                    setScannedCode(null);
                    setLoading(false);
                  },
                },
              ],
            );
          } catch (addError: any) {
            Alert.alert('Already Added', addError.message, [
              {
                text: 'OK',
                onPress: () => {
                  setScanning(true);
                  setScannedCode(null);
                  setLoading(false);
                },
              },
            ]);
          }
        } else {
          // Fallback to Open Library
          const olBook = await lookupByISBN(cleanCode);

          if (olBook) {
            const book: Book = {
              id: generateId(),
              title: olBook.title,
              authors: olBook.authors,
              description: olBook.description,
              coverUrl: olBook.coverUrl,
              isbn: olBook.isbn || cleanCode,
              pageCount: olBook.pageCount || 0,
              pagesRead: 0,
              publisher: olBook.publisher,
              publishedDate: olBook.publishedDate,
              categories: olBook.categories,
              status: 'want-to-read',
              addedAt: new Date().toISOString(),
              finishedAt: null,
              dominantColor: null,
              rating: 0,
            };

            try {
              await addBook(book);
              Alert.alert(
                'Book Found! 📚',
                `"${book.title}" has been added to your library.`,
                [
                  {
                    text: 'View Book',
                    onPress: () =>
                      navigation.navigate('BookDetail', { book }),
                  },
                  {
                    text: 'Scan Another',
                    onPress: () => {
                      setScanning(true);
                      setScannedCode(null);
                      setLoading(false);
                    },
                  },
                ],
              );
            } catch (addError: any) {
              Alert.alert('Already Added', addError.message, [
                {
                  text: 'OK',
                  onPress: () => {
                    setScanning(true);
                    setScannedCode(null);
                    setLoading(false);
                  },
                },
              ]);
            }
          } else {
            setError('Book not found for this ISBN. Try searching manually.');
            setLoading(false);
          }
        }
      } catch (err) {
        setError('Network error. Please check your connection and try again.');
        setLoading(false);
      }
    },
    [loading, scanning, navigation],
  );

  const handleManualISBN = () => {
    Alert.prompt
      ? Alert.prompt('Enter ISBN', 'Type the ISBN number manually:', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Search',
            onPress: (isbn?: string) => {
              if (isbn) {
                handleBarcodeScan({
                  nativeEvent: { codeStringValue: isbn },
                });
              }
            },
          },
        ])
      : Alert.alert(
          'Manual Entry',
          'Use the search screen to look up books by ISBN.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Go to Search',
              onPress: () => navigation.replace('Search'),
            },
          ],
        );
  };

  const CameraScanner = CameraKit?.CameraScreen || CameraKit?.Camera;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Camera View */}
      {CameraScanner && scanning ? (
        <CameraScanner
          style={StyleSheet.absoluteFill}
          scanBarcode
          onReadCode={handleBarcodeScan}
          showFrame={false}
          laserColor={Colors.amber}
          frameColor={Colors.amber}
          colorForScannerFrame={Colors.amber}
        />
      ) : !CameraScanner ? (
        <View style={styles.noCameraContainer}>
          <Text style={styles.noCameraEmoji}>📷</Text>
          <Text style={styles.noCameraTitle}>Camera Not Available</Text>
          <Text style={styles.noCameraText}>
            Camera module is not installed.{'\n'}
            Install react-native-camera-kit and rebuild.
          </Text>
        </View>
      ) : null}

      {/* Overlay */}
      <View style={styles.overlay} pointerEvents="box-none">
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan ISBN Barcode</Text>
          <View style={{ width: 40 }} />
        </Animated.View>

        {/* Scanner Frame */}
        {scanning && !loading && (
          <Animated.View
            entering={FadeIn.delay(200).duration(500)}
            style={styles.frameContainer}>
            <View style={styles.scanFrame}>
              {/* Corner decorations */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />

              {/* Scan line */}
              <Animated.View style={styles.scanLine} />
            </View>
            <Text style={styles.instructions}>
              Point the camera at a book's ISBN barcode
            </Text>
          </Animated.View>
        )}

        {/* Loading State */}
        {loading && (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={styles.loadingContainer}>
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color={Colors.amber} />
              <Text style={styles.loadingText}>Looking up ISBN...</Text>
              {scannedCode && (
                <Text style={styles.loadingCode}>{scannedCode}</Text>
              )}
            </View>
          </Animated.View>
        )}

        {/* Error State */}
        {error && (
          <Animated.View
            entering={FadeInDown.duration(400)}
            style={styles.errorContainer}>
            <View style={styles.errorCard}>
              <Text style={styles.errorEmoji}>😕</Text>
              <Text style={styles.errorText}>{error}</Text>
              <View style={styles.errorActions}>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setScanning(true);
                    setScannedCode(null);
                    setError(null);
                  }}>
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.searchButton}
                  onPress={() => navigation.replace('Search')}>
                  <Text style={styles.searchButtonText}>
                    Search Manually
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Bottom Actions */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(400)}
          style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.manualButton}
            onPress={handleManualISBN}>
            <Text style={styles.manualButtonText}>Enter ISBN manually</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: Colors.white,
  },
  headerTitle: {
    ...Typography.subtitle,
    color: Colors.white,
    flex: 1,
    textAlign: 'center',
  },
  frameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 260,
    height: 180,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: Colors.amber,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 8,
    right: 8,
    height: 2,
    backgroundColor: Colors.amber,
    opacity: 0.6,
    borderRadius: 1,
  },
  instructions: {
    ...Typography.body,
    color: Colors.white,
    textAlign: 'center',
    marginTop: Spacing.xxl,
    opacity: 0.8,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    backgroundColor: 'rgba(26, 20, 18, 0.95)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    minWidth: 200,
  },
  loadingText: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
  },
  loadingCode: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.sm,
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Menlo',
  },
  errorContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  errorCard: {
    backgroundColor: 'rgba(26, 20, 18, 0.95)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    alignItems: 'center',
    width: '100%',
  },
  errorEmoji: {
    fontSize: 40,
    marginBottom: Spacing.lg,
  },
  errorText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  errorActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  retryButton: {
    backgroundColor: Colors.amber,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  retryButtonText: {
    ...Typography.button,
    color: Colors.background,
  },
  searchButton: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchButtonText: {
    ...Typography.button,
    color: Colors.textPrimary,
  },
  bottomActions: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: 40,
  },
  manualButton: {
    backgroundColor: 'rgba(26, 20, 18, 0.8)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  manualButtonText: {
    ...Typography.button,
    color: Colors.textSecondary,
  },
  noCameraContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
  },
  noCameraEmoji: {
    fontSize: 64,
    marginBottom: Spacing.xxl,
  },
  noCameraTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  noCameraText: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default ScannerScreen;

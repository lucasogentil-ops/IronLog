import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet
} from 'react-native';

export default function AppHeader({ onBack, onMainMenu, onLogout }) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const chooseMainMenu = () => {
    setSettingsOpen(false);
    onMainMenu();
  };

  const chooseLogout = () => {
    setSettingsOpen(false);
    onLogout();
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.settingsArea}>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => setSettingsOpen((current) => !current)}
        >
          <Text style={styles.settingsText}>Settings</Text>
        </TouchableOpacity>

        {/* This is a simple dropdown: state decides if the menu is visible. */}
        {settingsOpen && (
          <View style={styles.dropdown}>
            <TouchableOpacity style={styles.dropdownItem} onPress={chooseMainMenu}>
              <Text style={styles.dropdownText}>Main Menu</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dropdownItem} onPress={chooseLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#111',
    zIndex: 10
  },
  backButton: {
    backgroundColor: '#252525',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10
  },
  backText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  settingsArea: {
    position: 'relative',
    alignItems: 'flex-end'
  },
  settingsButton: {
    backgroundColor: '#252525',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10
  },
  settingsText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  dropdown: {
    position: 'absolute',
    top: 46,
    right: 0,
    width: 150,
    backgroundColor: '#1c1c1c',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden'
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 14
  },
  dropdownText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  logoutText: {
    color: '#fca5a5',
    fontWeight: 'bold'
  }
});

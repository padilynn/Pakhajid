import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { TextInput, Button, Card, Text, Appbar } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import * as SQLite from "expo-sqlite";

export default function BarangScreen() {
  const db = SQLite.openDatabaseSync("barang.db");

  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    initDB();
    loadData();
  }, []);

  const initDB = async () => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS barang (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT,
        harga TEXT,
        stok TEXT,
        image TEXT
      );
    `);
  };

  const loadData = async () => {
    const result = await db.getAllAsync("SELECT * FROM barang");
    setData(result);
  };

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const tambahBarang = async () => {
    if (!nama || !harga || !stok) return;

    await db.runAsync(
      "INSERT INTO barang (nama, harga, stok, image) VALUES (?, ?, ?, ?)",
      [nama, harga, stok, image]
    );

    setNama("");
    setHarga("");
    setStok("");
    setImage(null);
    loadData();
  };

  const hapusBarang = async (id: number) => {
    await db.runAsync("DELETE FROM barang WHERE id = ?", [id]);
    loadData();
  };

  return (
    <>
      <Appbar.Header>
        <Appbar.Content title="To Do List Barang SQLite" />
      </Appbar.Header>

      <View style={styles.container}>
        <TextInput
          label="Nama Barang"
          value={nama}
          onChangeText={setNama}
          style={styles.input}
        />
        <TextInput
          label="Harga"
          value={harga}
          onChangeText={setHarga}
          keyboardType="numeric"
          style={styles.input}
        />
        <TextInput
          label="Stok"
          value={stok}
          onChangeText={setStok}
          keyboardType="numeric"
          style={styles.input}
        />

        <Button mode="outlined" onPress={pickImage} style={styles.input}>
          Pilih Gambar
        </Button>

        <Button mode="contained" onPress={tambahBarang}>
          Tambah Barang
        </Button>

        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              {item.image && <Card.Cover source={{ uri: item.image }} />}
              <Card.Content>
                <Text variant="titleMedium">{item.nama}</Text>
                <Text>Harga: Rp {item.harga}</Text>
                <Text>Stok: {item.stok}</Text>
              </Card.Content>
              <Card.Actions>
                <Button onPress={() => hapusBarang(item.id)} textColor="red">
                  Hapus
                </Button>
              </Card.Actions>
            </Card>
          )}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { marginBottom: 10 },
  card: { marginTop: 10 },
});
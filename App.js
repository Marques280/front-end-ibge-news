import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert, ScrollView, StyleSheet, Linking } from 'react-native';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import { API_URL } from './src/config';

const Stack = createNativeStackNavigator();
const IBGE_URL = 'https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=20&page=1&tipo=noticia';
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#f3f6fa', padding: 18 }, card: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 }, title: { fontSize: 19, fontWeight: '700', color: '#163b68', marginBottom: 8 }, body: { fontSize: 15, color: '#344054', lineHeight: 23 }, button: { backgroundColor: '#1464a5', padding: 13, borderRadius: 9, marginVertical: 7 }, buttonText: { color: 'white', fontWeight: '700', textAlign: 'center' }, muted: { color: '#667085', marginBottom: 10 }, nav: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 } });
const Button = ({ label, onPress }) => <Pressable accessibilityRole="button" style={styles.button} onPress={onPress}><Text style={styles.buttonText}>{label}</Text></Pressable>;
const Message = ({ text }) => <Text style={styles.muted}>{text}</Text>;
function NewsScreen({ navigation }) {
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = async () => { setLoading(true); setError(''); try { const r = await fetch(IBGE_URL); if (!r.ok) throw new Error(`HTTP ${r.status}`); const json = await r.json(); setItems(Array.isArray(json.items) ? json.items : []); } catch (e) { setError('Falha ao carregar notícias: ' + e.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  return <View style={styles.page}><View style={styles.nav}><Button label="Localização" onPress={() => navigation.navigate('Localização')} /><Button label="Registros" onPress={() => navigation.navigate('Registros')} /></View>{loading ? <ActivityIndicator /> : error ? <><Message text={error}/><Button label="Tentar novamente" onPress={load}/></> : <FlatList data={items} keyExtractor={item => String(item.id)} ListEmptyComponent={<Message text="Nenhuma notícia encontrada." />} renderItem={({item}) => <Pressable style={styles.card} onPress={() => navigation.navigate('Detalhes', { noticia: item })}><Text style={styles.title}>{item.titulo}</Text><Text style={styles.muted}>{item.data_publicacao}</Text><Text style={styles.body} numberOfLines={3}>{item.introducao}</Text></Pressable>} />}</View>;
}
function DetailsScreen({ route, navigation }) {
  const n = route.params.noticia;
  return <ScrollView style={styles.page}><View style={styles.card}><Text style={styles.title}>{n.titulo}</Text><Message text={n.data_publicacao}/><Text style={styles.body}>{n.introducao}</Text></View><Button label="Abrir notícia completa" onPress={() => { if (n.link) Linking.openURL(n.link.replace(/^http:/, 'https:')).catch(() => Alert.alert('Não foi possível abrir o link')); }} /><Button label="Associar à minha localização" onPress={() => navigation.navigate('Localização', { noticia: { id: n.id, titulo: n.titulo, data_publicacao: n.data_publicacao } })} /></ScrollView>;
}
function LocationScreen({ route, navigation }) {
  const noticia = route.params?.noticia;
  const [coords, setCoords] = useState(null); const [busy, setBusy] = useState(false);
  const locate = async () => { setBusy(true); try { const permission = await Location.requestForegroundPermissionsAsync(); if (permission.status !== 'granted') { Alert.alert('Permissão negada', 'Autorize a localização nas configurações do dispositivo.'); return; } const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }); setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude }); } catch (e) { Alert.alert('Erro de localização', e.message); } finally { setBusy(false); } };
  const save = async () => { if (!coords || !noticia) return; setBusy(true); try { const response = await fetch(`${API_URL}/registros`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ noticiaId: noticia.id, titulo: noticia.titulo, dataPublicacao: noticia.data_publicacao, ...coords }) }); const json = await response.json(); if (!response.ok) throw new Error(json.erro || 'Erro no servidor'); Alert.alert('Sucesso', 'Notícia e localização registradas.'); navigation.navigate('Registros'); } catch (e) { Alert.alert('Falha ao salvar', e.message); } finally { setBusy(false); } };
  return <View style={styles.page}><Text style={styles.title}>Minha localização</Text><Message text="A localização só é coletada quando você solicita. Para registrar uma notícia, abra seus detalhes primeiro."/><Button label={busy ? 'Aguarde...' : 'Obter localização atual'} onPress={locate}/>{coords && <View style={styles.card}><Text>Latitude: {coords.latitude.toFixed(6)}</Text><Text>Longitude: {coords.longitude.toFixed(6)}</Text></View>}{noticia && <Message text={`Notícia selecionada: ${noticia.titulo}`}/ >}{coords && noticia && <Button label="Salvar notícia e localização" onPress={save}/ >}{busy && <ActivityIndicator/>}</View>;
}
function RecordsScreen() {
  const [records, setRecords] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  useFocusEffect(useCallback(() => { let active = true; const load = async () => { setLoading(true); setError(''); try { const r = await fetch(`${API_URL}/registros`); if (!r.ok) throw new Error(`HTTP ${r.status}`); const data = await r.json(); if (active) setRecords(data); } catch (e) { if (active) setError('Não foi possível consultar o backend: ' + e.message); } finally { if (active) setLoading(false); } }; load(); return () => { active = false; }; }, []));
  return <View style={styles.page}>{loading ? <ActivityIndicator/> : error ? <Message text={error}/> : <FlatList data={records} keyExtractor={item => String(item.id)} ListEmptyComponent={<Message text="Nenhum registro salvo ainda."/>} renderItem={({item}) => <View style={styles.card}><Text style={styles.title}>{item.titulo}</Text><Text style={styles.body}>Latitude: {item.latitude} | Longitude: {item.longitude}</Text><Message text={`Salvo em: ${item.criado_em}`}/></View>}/>}</View>;
}
export default function App() { return <NavigationContainer><Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#1464a5' }, headerTintColor: '#fff' }}><Stack.Screen name="Notícias" component={NewsScreen}/><Stack.Screen name="Detalhes" component={DetailsScreen}/><Stack.Screen name="Localização" component={LocationScreen}/><Stack.Screen name="Registros" component={RecordsScreen}/></Stack.Navigator></NavigationContainer>; }

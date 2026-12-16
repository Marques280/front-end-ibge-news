
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Linking,
  TextInput,
  RefreshControl,
  Modal,
  StatusBar
} from 'react-native';

import {
  NavigationContainer,
  useFocusEffect
} from '@react-navigation/native';

import {
  createNativeStackNavigator
} from '@react-navigation/native-stack';

import * as Location from 'expo-location';

import { API_URL } from './src/config';

const Stack = createNativeStackNavigator();

const IBGE_URL =
  'https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=30&page=1&tipo=noticia';

const API = API_URL.replace(/\/$/, '');

const colors = {
  navy: '#102A43',
  blue: '#1769AA',
  blueLight: '#EAF2F9',
  background: '#F3F6FA',
  white: '#FFFFFF',
  text: '#243B53',
  muted: '#8293A5',
  border: '#E1E8F0',
  green: '#16865B',
  red: '#D64545'
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },

  content: {
    padding: 18,
    paddingBottom: 25
  },

  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 25,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },

  logo: {
    color: colors.white,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 0.5
  },

  headerSubtitle: {
    color: '#B9D1E5',
    fontSize: 13,
    marginTop: 7
  },

  headerTitle: {
    color: colors.white,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 7
  },

  sectionTitle: {
    color: colors.navy,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 14
  },

  search: {
    backgroundColor: colors.white,
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 13,
    marginTop: 20,
    fontSize: 14,
    color: colors.text
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 17,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 5
  },

  tag: {
    color: colors.blue,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 9
  },

  cardTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 8
  },

  muted: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 9
  },

  body: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 22
  },

  primaryButton: {
    backgroundColor: colors.blue,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },

  secondaryButton: {
    backgroundColor: colors.blueLight,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10
  },

  dangerButton: {
    backgroundColor: '#FDECEC',
    padding: 13,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 9
  },

  buttonText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14
  },

  secondaryText: {
    color: colors.blue,
    fontWeight: '800',
    fontSize: 14
  },

  dangerText: {
    color: colors.red,
    fontWeight: '800',
    fontSize: 14
  },

  bottomNav: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 12,
    paddingBottom: 15,
    justifyContent: 'space-around'
  },

  navItem: {
    alignItems: 'center',
    flex: 1
  },

  navIcon: {
    fontSize: 21,
    marginBottom: 4
  },

  navLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted
  },

  navActive: {
    color: colors.blue
  },

  empty: {
    alignItems: 'center',
    padding: 30
  },

  emptyIcon: {
    fontSize: 35,
    marginBottom: 12
  },

  emptyText: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 22
  },

  formTitle: {
    color: colors.navy,
    fontSize: 21,
    fontWeight: '800',
    marginBottom: 18
  },

  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 12
  },

  input: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 11,
    padding: 13,
    color: colors.text,
    fontSize: 14
  },

  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(16,42,67,0.55)',
    justifyContent: 'center',
    padding: 20
  },

  modalCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 20,
    maxHeight: '90%'
  },

  coordinateBox: {
    backgroundColor: colors.blueLight,
    borderRadius: 13,
    padding: 15,
    marginTop: 15
  }
});

function Button({ title, onPress, secondary, danger, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        secondary ? styles.secondaryButton :
        danger ? styles.dangerButton :
        styles.primaryButton,
        disabled && { opacity: 0.5 }
      ]}
    >
      <Text style={
        danger ? styles.dangerText :
        secondary ? styles.secondaryText :
        styles.buttonText
      }>
        {title}
      </Text>
    </Pressable>
  );
}

function BottomNav({ navigation, active }) {
  const tabs = [
    { name: 'Notícias', label: 'Início', icon: '⌂' },
    { name: 'Registros', label: 'Salvos', icon: '▣' },
    { name: 'Localização', label: 'Localização', icon: '⌖' }
  ];

  return (
    <View style={styles.bottomNav}>
      {tabs.map(tab => (
        <Pressable
          key={tab.name}
          style={styles.navItem}
          onPress={() => navigation.navigate(tab.name)}
        >
          <Text style={[
            styles.navIcon,
            active === tab.name && styles.navActive
          ]}>
            {tab.icon}
          </Text>

          <Text style={[
            styles.navLabel,
            active === tab.name && styles.navActive
          ]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ScreenLayout({ children, navigation, active }) {
  return (
    <View style={styles.screen}>
      <View style={{ flex: 1 }}>
        {children}
      </View>

      <BottomNav navigation={navigation} active={active} />
    </View>
  );
}

function Header({ subtitle }) {
  return (
    <View style={styles.header}>
      <Text style={styles.logo}>IBGE News</Text>
      <Text style={styles.headerSubtitle}>{subtitle}</Text>
    </View>
  );
}

function NewsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadNews = async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const response = await fetch(IBGE_URL);

      if (!response.ok) {
        throw new Error('Não foi possível consultar o IBGE.');
      }

      const json = await response.json();

      setItems(Array.isArray(json.items) ? json.items : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const filtered = items.filter(item =>
    (item.titulo || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <ScreenLayout navigation={navigation} active="Notícias">
      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNews(true)}
            tintColor={colors.blue}
          />
        }
        ListHeaderComponent={
          <>
            <Header subtitle="INFORMAÇÃO QUE IMPORTA" />

            <View style={styles.content}>
              <Text style={styles.headerTitle}>
                Notícias do Brasil.
              </Text>

              <Text style={[styles.muted, { marginBottom: 15 }]}>
                Fique por dentro das últimas informações do IBGE.
              </Text>

              <TextInput
                style={styles.search}
                placeholder="⌕  Buscar notícias..."
                placeholderTextColor={colors.muted}
                value={search}
                onChangeText={setSearch}
              />

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 25
              }}>
                <Text style={styles.sectionTitle}>
                  Últimas notícias
                </Text>

                <Pressable onPress={() => loadNews(true)}>
                  <Text style={{
                    color: colors.blue,
                    fontWeight: '700',
                    fontSize: 12
                  }}>
                    Atualizar ↻
                  </Text>
                </Pressable>
              </View>

              {loading && (
                <ActivityIndicator
                  size="large"
                  color={colors.blue}
                  style={{ margin: 30 }}
                />
              )}

              {!!error && (
                <View style={styles.card}>
                  <Text style={styles.body}>{error}</Text>
                  <Button
                    title="Tentar novamente"
                    onPress={() => loadNews()}
                  />
                </View>
              )}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, { marginHorizontal: 18 }]}
            onPress={() =>
              navigation.navigate('Detalhes', { noticia: item })
            }
          >
            <Text style={styles.tag}>IBGE • NOTÍCIA</Text>

            <Text style={styles.cardTitle}>
              {item.titulo}
            </Text>

            <Text style={styles.muted}>
              {item.data_publicacao || 'Data não informada'}
            </Text>

            <Text style={styles.body} numberOfLines={3}>
              {item.introducao}
            </Text>

            <Text style={{
              color: colors.blue,
              fontWeight: '800',
              fontSize: 13,
              marginTop: 14
            }}>
              Ler notícia completa →
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>⌕</Text>
              <Text style={styles.emptyText}>
                Nenhuma notícia encontrada.
              </Text>
            </View>
          ) : null
        }
      />
    </ScreenLayout>
  );
}

function DetailsScreen({ route, navigation }) {
  const noticia = route.params.noticia;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={{
            color: colors.blue,
            fontWeight: '800',
            marginBottom: 20
          }}>
            ← Voltar
          </Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.tag}>NOTÍCIA DO IBGE</Text>

          <Text style={[styles.cardTitle, { fontSize: 23, lineHeight: 31 }]}>
            {noticia.titulo}
          </Text>

          <Text style={styles.muted}>
            {noticia.data_publicacao}
          </Text>

          <View style={{
            height: 1,
            backgroundColor: colors.border,
            marginVertical: 15
          }} />

          <Text style={styles.body}>
            {noticia.introducao}
          </Text>
        </View>

        <Button
          title="Abrir notícia completa ↗"
          onPress={() => {
            if (noticia.link) {
              Linking.openURL(
                noticia.link.replace(/^http:/, 'https:')
              ).catch(() =>
                Alert.alert('Erro', 'Não foi possível abrir a notícia.')
              );
            } else {
              Alert.alert('Aviso', 'Link da notícia indisponível.');
            }
          }}
        />

        <Button
          title="Associar à minha localização"
          secondary
          onPress={() =>
            navigation.navigate('Localização', {
              noticia: {
                id: noticia.id,
                titulo: noticia.titulo,
                data_publicacao: noticia.data_publicacao
              }
            })
          }
        />
      </ScrollView>
    </View>
  );
}

function LocationScreen({ route, navigation }) {
  const noticia = route.params?.noticia;

  const [coords, setCoords] = useState(null);
  const [busy, setBusy] = useState(false);

  const locate = async () => {
    setBusy(true);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso à localização para continuar.'
        );
        return;
      }

      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        });

      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      });
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!coords || !noticia) return;

    setBusy(true);

    try {
      const response = await fetch(`${API}/registros`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          noticiaId: Number(noticia.id),
          titulo: noticia.titulo,
          dataPublicacao: noticia.data_publicacao || '',
          ...coords
        })
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.erro || 'Erro ao salvar.');
      }

      Alert.alert(
        'Registro realizado!',
        'A notícia foi associada à sua localização.'
      );

      navigation.navigate('Registros');
    } catch (error) {
      Alert.alert('Falha ao salvar', error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenLayout navigation={navigation} active="Localização">
      <ScrollView contentContainerStyle={styles.content}>
        <Header subtitle="SUA LOCALIZAÇÃO, SUAS NOTÍCIAS" />

        <View style={{ marginTop: 25 }}>
          <Text style={styles.sectionTitle}>
            Minha localização
          </Text>

          <View style={styles.card}>
            <Text style={{ fontSize: 30, marginBottom: 12 }}>
              ⌖
            </Text>

            <Text style={styles.cardTitle}>
              Associe notícias ao seu local
            </Text>

            <Text style={styles.body}>
              Obtenha suas coordenadas e registre a localização
              junto com uma notícia selecionada.
            </Text>

            <Button
              title={busy ? 'Obtendo localização...' : 'Obter localização atual'}
              onPress={locate}
              disabled={busy}
            />

            {coords && (
              <View style={styles.coordinateBox}>
                <Text style={styles.tag}>LOCALIZAÇÃO IDENTIFICADA</Text>

                <Text style={styles.body}>
                  Latitude: {coords.latitude.toFixed(6)}
                </Text>

                <Text style={styles.body}>
                  Longitude: {coords.longitude.toFixed(6)}
                </Text>
              </View>
            )}
          </View>

          {noticia ? (
            <View style={styles.card}>
              <Text style={styles.tag}>NOTÍCIA SELECIONADA</Text>

              <Text style={styles.cardTitle}>
                {noticia.titulo}
              </Text>

              {coords && (
                <Button
                  title={busy ? 'Salvando...' : 'Salvar notícia e localização'}
                  onPress={save}
                  disabled={busy}
                />
              )}
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.body}>
                Para salvar uma notícia com sua localização,
                abra uma notícia na tela Início e escolha
                "Associar à minha localização".
              </Text>
            </View>
          )}

          {busy && (
            <ActivityIndicator
              color={colors.blue}
              style={{ margin: 15 }}
            />
          )}
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

function RecordsScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/registros`);

      if (!response.ok) {
        throw new Error('Não foi possível consultar os registros.');
      }

      const data = await response.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [])
  );

  const updateField = (field, value) => {
    setEditing(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const saveEdit = async () => {
    if (!editing || !editing.titulo.trim()) {
      Alert.alert('Atenção', 'Informe um título para o registro.');
      return;
    }

    const latitude = Number(editing.latitude);
    const longitude = Number(editing.longitude);
    const noticiaId = Number(editing.noticia_id);

    if (
      !Number.isSafeInteger(noticiaId) ||
      noticiaId <= 0 ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      Alert.alert('Dados inválidos', 'Confira o ID da notícia e as coordenadas.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API}/registros/${editing.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            noticiaId,
            titulo: editing.titulo.trim(),
            dataPublicacao: editing.data_publicacao || '',
            latitude,
            longitude
          })
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.erro || 'Não foi possível atualizar.');
      }

      setEditing(null);
      await loadRecords();

      Alert.alert('Sucesso', 'Registro atualizado com sucesso!');
    } catch (e) {
      Alert.alert('Erro ao editar', e.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = (id) => {
    Alert.alert(
      'Excluir registro',
      'Tem certeza de que deseja excluir este registro?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `${API}/registros/${id}`,
                { method: 'DELETE' }
              );

              const json = await response.json();

              if (!response.ok) {
                throw new Error(json.erro || 'Erro ao excluir.');
              }

              setRecords(previous =>
                previous.filter(item => item.id !== id)
              );

              Alert.alert('Pronto!', 'Registro excluído.');
            } catch (e) {
              Alert.alert('Erro', e.message);
            }
          }
        }
      ]
    );
  };

  return (
    <ScreenLayout navigation={navigation} active="Registros">
      <View style={{ flex: 1 }}>
        <Header subtitle="SUAS NOTÍCIAS REGISTRADAS" />

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Notícias salvas</Text>

          <Text style={styles.muted}>
            Gerencie suas notícias e localizações registradas.
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            color={colors.blue}
            size="large"
            style={{ margin: 30 }}
          />
        ) : error ? (
          <View style={styles.content}>
            <Text style={styles.body}>{error}</Text>
            <Button title="Tentar novamente" onPress={loadRecords} />
          </View>
        ) : (
          <FlatList
            data={records}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 20 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>▣</Text>
                <Text style={styles.emptyText}>
                  Você ainda não possui notícias salvas.
                  {'\n'}Explore as notícias e registre sua primeira localização!
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.tag}>REGISTRO #{item.id}</Text>

                <Text style={styles.cardTitle}>
                  {item.titulo}
                </Text>

                <Text style={styles.muted}>
                  Publicação: {item.data_publicacao || 'Não informada'}
                </Text>

                <View style={styles.coordinateBox}>
                  <Text style={styles.body}>
                    Latitude: {item.latitude}
                  </Text>

                  <Text style={styles.body}>
                    Longitude: {item.longitude}
                  </Text>
                </View>

                <Text style={[styles.muted, { marginTop: 12 }]}>
                  Salvo em: {item.criado_em}
                </Text>

                <Button
                  title="✎  Editar registro"
                  secondary
                  onPress={() =>
                    setEditing({
                      ...item,
                      noticia_id: String(item.noticia_id),
                      latitude: String(item.latitude),
                      longitude: String(item.longitude),
                      titulo: item.titulo || '',
                      data_publicacao: item.data_publicacao || ''
                    })
                  }
                />

                <Button
                  title="Excluir registro"
                  danger
                  onPress={() => deleteRecord(item.id)}
                />
              </View>
            )}
          />
        )}
      </View>

      <Modal
        visible={!!editing}
        transparent
        animationType="slide"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.modalBackground}>
          <ScrollView
            style={styles.modalCard}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.formTitle}>Editar registro</Text>

            <Text style={styles.label}>Título da notícia</Text>
            <TextInput
              style={styles.input}
              value={editing?.titulo || ''}
              onChangeText={value => updateField('titulo', value)}
              placeholder="Título"
            />

            <Text style={styles.label}>ID da notícia</Text>
            <TextInput
              style={styles.input}
              value={editing?.noticia_id || ''}
              keyboardType="numeric"
              onChangeText={value => updateField('noticia_id', value)}
            />

            <Text style={styles.label}>Data de publicação</Text>
            <TextInput
              style={styles.input}
              value={editing?.data_publicacao || ''}
              onChangeText={value => updateField('data_publicacao', value)}
            />

            <Text style={styles.label}>Latitude</Text>
            <TextInput
              style={styles.input}
              value={editing?.latitude || ''}
              keyboardType="decimal-pad"
              onChangeText={value => updateField('latitude', value)}
            />

            <Text style={styles.label}>Longitude</Text>
            <TextInput
              style={styles.input}
              value={editing?.longitude || ''}
              keyboardType="decimal-pad"
              onChangeText={value => updateField('longitude', value)}
            />

            <Button
              title={saving ? 'Salvando...' : 'Salvar alterações'}
              onPress={saveEdit}
              disabled={saving}
            />

            <Button
              title="Cancelar"
              secondary
              onPress={() => setEditing(null)}
            />
          </ScrollView>
        </View>
      </Modal>
    </ScreenLayout>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar
        backgroundColor={colors.navy}
        barStyle="light-content"
      />

      <Stack.Navigator
        initialRouteName="Notícias"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right'
        }}
      >
        <Stack.Screen
          name="Notícias"
          component={NewsScreen}
        />

        <Stack.Screen
          name="Detalhes"
          component={DetailsScreen}
        />

        <Stack.Screen
          name="Localização"
          component={LocationScreen}
        />

        <Stack.Screen
          name="Registros"
          component={RecordsScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

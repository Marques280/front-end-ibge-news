import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  createContext,
  useMemo,
} from 'react';

import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  ScrollView,
  TextInput,
  StyleSheet,
  Linking,
  Modal,
  RefreshControl,
} from 'react-native';

import {
  NavigationContainer,
  useFocusEffect,
} from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import { API_URL } from './src/config';

const Stack = createNativeStackNavigator();

const API = API_URL;

const IBGE_URL =
  'https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=30&page=1&tipo=noticia';

// CATEGORIAS DAS NOTICIAS
function getNewsCategory(item) {
  const editorial = Array.isArray(item.editorias)
    ? item.editorias.join(' ')
    : String(item.editorias || item.editoria || '');

  const content = `${editorial} ${item.titulo || ''} ${
    item.introducao || ''
  }`.toLowerCase();

  if (/geociencias|geociências|territorio|território|cartografia|mapa/.test(content)) {
    return 'Geociências';
  }

  if (/meio ambiente|ambiental|desmatamento|biodiversidade|clima/.test(content)) {
    return 'Meio ambiente';
  }

  if (/economia|economico|econômico|inflação|inflacao|pib|industria|indústria|comercio|comércio|agropecuaria|agropecuária/.test(content)) {
    return 'Economia';
  }

  if (/social|população|populacao|saúde|saude|educação|educacao|cultura|moradia|trabalho/.test(content)) {
    return 'Sociedade';
  }

  return 'Geral';
}

const NEWS_CATEGORIES = [
  'Todas',
  'Economia',
  'Sociedade',
  'Geociências',
  'Meio ambiente',
  'Geral',
];

// CONTEXTO DO TEMA
const ThemeContext = createContext(null);

// CORES DO MODO CLARO
const lightColors = {
  navy: '#102A43',
  blue: '#1769AA',
  blueLight: '#EAF2F9',
  background: '#F3F6FA',
  white: '#FFFFFF',
  text: '#243B53',
  muted: '#627D98',
  border: '#D9E2EC',
  red: '#C0392B',
  green: '#16845B',
  cardBorder: '#E6EDF4',
  inputBackground: '#FFFFFF',
};

// CORES DO MODO ESCURO
const darkColors = {
  navy: '#0B1724',
  blue: '#65A9F3',
  blueLight: '#203A55',
  background: '#101B2A',
  white: '#18283A',
  text: '#E6EEF7',
  muted: '#A9B8C8',
  border: '#2D4055',
  red: '#FF7777',
  green: '#55D6A0',
  cardBorder: '#2D4055',
  inputBackground: '#18283A',
};

// ESTILOS DINÂMICOS
function createStyles(colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

    page: {
      flex: 1,
      paddingHorizontal: 18,
      paddingTop: 18,
    },

    header: {
      backgroundColor: colors.navy,
      paddingHorizontal: 22,
      paddingTop: 22,
      paddingBottom: 24,
      borderBottomLeftRadius: 22,
      borderBottomRightRadius: 22,
    },

    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    headerTitle: {
      fontSize: 27,
      fontWeight: '800',
      color: '#FFFFFF',
    },

    themeToggle: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: 'rgba(255,255,255,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    themeToggleText: {
      fontSize: 21,
      color: '#FFFFFF',
    },

    headerSubtitle: {
      fontSize: 11,
      color: '#C9D9E8',
      letterSpacing: 1.5,
      marginTop: 9,
      fontWeight: '700',
    },

    content: {
      paddingHorizontal: 18,
      paddingTop: 20,
    },

    sectionTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 6,
    },

    muted: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
    },

    body: {
      color: colors.text,
      fontSize: 15,
      lineHeight: 23,
    },

    card: {
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 17,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      elevation: 2,
      shadowColor: '#000000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
    },

    tag: {
      color: colors.blue,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1,
      marginBottom: 9,
    },

    cardTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
      lineHeight: 24,
      marginBottom: 8,
    },

    input: {
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 11,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 14,
      color: colors.text,
      marginBottom: 14,
    },

    search: {
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      paddingHorizontal: 15,
      paddingVertical: 13,
      fontSize: 14,
      marginTop: 16,
      marginBottom: 14,
      color: colors.text,
    },

    categoryRow: {
      marginBottom: 16,
    },

    categoryChip: {
      paddingVertical: 9,
      paddingHorizontal: 15,
      borderRadius: 20,
      backgroundColor: colors.blueLight,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
    },

    categoryChipActive: {
      backgroundColor: colors.blue,
      borderColor: colors.blue,
    },

    categoryText: {
      color: colors.text,
      fontSize: 12,
      fontWeight: '700',
    },

    categoryTextActive: {
      color: '#FFFFFF',
    },

    button: {
      backgroundColor: colors.blue,
      paddingVertical: 13,
      paddingHorizontal: 16,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 9,
      minHeight: 45,
    },

    buttonSecondary: {
      backgroundColor: colors.blueLight,
    },

    buttonDanger: {
      backgroundColor: colors.red,
    },

    buttonDisabled: {
      opacity: 0.55,
    },

    buttonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
    },

    buttonTextSecondary: {
      color: colors.blue,
    },

    nav: {
      flexDirection: 'row',
      backgroundColor: colors.white,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingVertical: 10,
      paddingHorizontal: 8,
      justifyContent: 'space-around',
    },

    navItem: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      paddingVertical: 5,
    },

    navIcon: {
      fontSize: 19,
      marginBottom: 3,
      color: colors.muted,
    },

    navText: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.muted,
    },

    navActive: {
      color: colors.blue,
    },

    empty: {
      alignItems: 'center',
      padding: 30,
    },

    emptyIcon: {
      fontSize: 34,
      color: colors.blue,
      marginBottom: 12,
    },

    emptyText: {
      color: colors.muted,
      textAlign: 'center',
      lineHeight: 22,
    },

    coordinateBox: {
      backgroundColor: colors.blueLight,
      borderRadius: 10,
      padding: 12,
      marginTop: 12,
    },

    label: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 7,
    },

    modalBackground: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.65)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 18,
    },

    modalCard: {
      backgroundColor: colors.white,
      borderRadius: 18,
      padding: 21,
      width: '100%',
      maxWidth: 480,
      maxHeight: '90%',
    },

    formTitle: {
      fontSize: 21,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 16,
    },

    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 13,
    },

    // ESTILOS DA TELA DE PERFIL
    profileHero: {
      alignItems: 'center',
      backgroundColor: colors.navy,
      borderRadius: 18,
      padding: 24,
      marginBottom: 16,
    },

    profileAvatar: {
      width: 82,
      height: 82,
      borderRadius: 41,
      backgroundColor: 'rgba(255,255,255,0.16)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.35)',
    },

    profileAvatarText: {
      fontSize: 38,
    },

    profileName: {
      color: '#FFFFFF',
      fontSize: 21,
      fontWeight: '800',
      textAlign: 'center',
    },

    profileCaption: {
      color: '#C9D9E8',
      fontSize: 12,
      marginTop: 5,
      textAlign: 'center',
    },

    profileFeature: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    profileFeatureIcon: {
      fontSize: 20,
      width: 38,
    },

    profileFeatureText: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
  });
}

// HOOK PARA ACESSAR O TEMA
function useAppTheme() {
  const theme = useContext(ThemeContext);

  const darkMode = theme?.darkMode || false;
  const setDarkMode = theme?.setDarkMode;

  const colors = darkMode ? darkColors : lightColors;

  const styles = useMemo(
    () => createStyles(colors),
    [darkMode]
  );

  return {
    darkMode,
    setDarkMode,
    colors,
    styles,
  };
}

// BOTÃO PADRÃO
function Button({
  title,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
}) {
  const { styles } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        danger && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          secondary && styles.buttonTextSecondary,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

// CABEÇALHO COM BOTÃO DE TEMA
function Header({ subtitle }) {
  const { darkMode, setDarkMode, styles } = useAppTheme();

  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.headerTitle}>
          IBGE News
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'
          }
          style={styles.themeToggle}
          onPress={() => setDarkMode(previous => !previous)}
        >
          <Text style={styles.themeToggleText}>
            {darkMode ? '☀️' : '🌙'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.headerSubtitle}>
        {subtitle}
      </Text>
    </View>
  );
}

// NAVEGAÇÃO INFERIOR
function BottomNav({ navigation, active }) {
  const { styles } = useAppTheme();

  const tabs = [
    { name: 'Notícias', label: 'Início', icon: '⌂' },
    { name: 'Registros', label: 'Salvos', icon: '▣' },
    { name: 'Localização', label: 'Localização', icon: '⌖' },
    { name: 'Perfil', label: 'Perfil', icon: '☺' },
  ];

  return (
    <View style={styles.nav}>
      {tabs.map(tab => {
        const selected = active === tab.name;

        return (
          <Pressable
            key={tab.name}
            style={styles.navItem}
            onPress={() => navigation.navigate(tab.name)}
          >
            <Text
              style={[
                styles.navIcon,
                selected && styles.navActive,
              ]}
            >
              {tab.icon}
            </Text>

            <Text
              style={[
                styles.navText,
                selected && styles.navActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ESTRUTURA PADRÃO DAS TELAS
function ScreenLayout({ navigation, active, children }) {
  const { styles } = useAppTheme();

  return (
    <View style={styles.screen}>
      <View style={{ flex: 1 }}>
        {children}
      </View>

      <BottomNav
        navigation={navigation}
        active={active}
      />
    </View>
  );
}
// TELA DE NOTÍCIAS

function NewsScreen({ navigation }) {
  const { styles, colors } = useAppTheme();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');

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

  const filteredItems = items.filter(item => {
    const titleMatches = (item.titulo || '')
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const categoryMatches =
      selectedCategory === 'Todas' ||
      getNewsCategory(item) === selectedCategory;

    return titleMatches && categoryMatches;
  });

  const featuredNews = filteredItems[0];
  const remainingNews = filteredItems.slice(1);

  const openDetails = item => {
    navigation.navigate('Detalhes', {
      noticia: item,
    });
  };

  const HomeSectionTitle = ({ title, subtitle }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? (
        <Text style={styles.muted}>{subtitle}</Text>
      ) : null}
    </View>
  );

  return (
    <ScreenLayout navigation={navigation} active="Notícias">
      <Header subtitle="INFORMAÇÃO OFICIAL PARA ENTENDER O BRASIL" />

      <FlatList
        data={remainingNews}
        keyExtractor={item => String(item.id)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 22,
          paddingBottom: 30,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNews(true)}
            colors={[colors.blue]}
          />
        }
        ListHeaderComponent={
          <View>
            {/* APRESENTAÇÃO */}
            <View
              style={{
                backgroundColor: colors.navy,
                borderRadius: 20,
                padding: 22,
                marginBottom: 25,
              }}
            >
              <Text
                style={{
                  color: '#8FC5FA',
                  fontSize: 11,
                  fontWeight: '800',
                  letterSpacing: 1.5,
                  marginBottom: 12,
                }}
              >
                DESCUBRA O BRASIL
              </Text>

              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 25,
                  fontWeight: '900',
                  lineHeight: 33,
                  marginBottom: 10,
                }}
              >
                Conheça melhor o país por meio de informações oficiais.
              </Text>

              <Text
                style={{
                  color: '#D5E4F2',
                  fontSize: 14,
                  lineHeight: 22,
                }}
              >
                Notícias, indicadores e curiosidades para você
                entender o que acontece no Brasil.
              </Text>

              <View
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: colors.blue,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  borderRadius: 9,
                  marginTop: 18,
                }}
              >
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: '800',
                    fontSize: 12,
                  }}
                >
                  Informação que aproxima você do Brasil
                </Text>
              </View>
            </View>

            {/* DESTAQUE */}
            <HomeSectionTitle
              title="Em destaque"
              subtitle="Uma publicação recente para você acompanhar."
            />

            {loading ? (
              <View
                style={[
                  styles.card,
                  {
                    alignItems: 'center',
                    paddingVertical: 25,
                  },
                ]}
              >
                <ActivityIndicator
                  color={colors.blue}
                  size="large"
                />
                <Text style={[styles.muted, { marginTop: 12 }]}>
                  Buscando notícias do IBGE...
                </Text>
              </View>
            ) : error ? (
              <View style={styles.card}>
                <Text style={styles.body}>{error}</Text>

                <Button
                  title="Tentar novamente"
                  onPress={() => loadNews()}
                />
              </View>
            ) : featuredNews ? (
              <Pressable
                onPress={() => openDetails(featuredNews)}
                style={{
                  backgroundColor: colors.white,
                  borderRadius: 18,
                  padding: 19,
                  marginBottom: 27,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderLeftWidth: 5,
                  borderLeftColor: colors.blue,
                  elevation: 2,
                  shadowColor: '#000000',
                  shadowOpacity: 0.06,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 3 },
                }}
              >
                <Text style={styles.tag}>
                  ✦  PUBLICAÇÃO EM DESTAQUE
                </Text>

                <Text style={styles.cardTitle}>
                  {featuredNews.titulo}
                </Text>

                <Text style={styles.muted}>
                  {featuredNews.data_publicacao || 'Data não informada'}
                </Text>

                <Text
                  style={[
                    styles.body,
                    { marginTop: 12 },
                  ]}
                  numberOfLines={4}
                >
                  {featuredNews.introducao || 'Consulte os detalhes desta publicação.'}
                </Text>

                <Text
                  style={{
                    color: colors.blue,
                    fontWeight: '900',
                    marginTop: 16,
                  }}
                >
                  Ler publicação completa →
                </Text>
              </Pressable>
            ) : null}

            {/* EXPLORAR ASSUNTOS */}
            <HomeSectionTitle
              title="Explore por assunto"
              subtitle="Encontre informações sobre diferentes áreas do Brasil."
            />

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                marginBottom: 24,
              }}
            >
              {[
                { name: 'Economia', icon: '📊' },
                { name: 'Sociedade', icon: '👥' },
                { name: 'Geociências', icon: '🌎' },
                { name: 'Meio ambiente', icon: '🌿' },
              ].map(category => (
                <Pressable
                  key={category.name}
                  onPress={() => {
                    setSelectedCategory(category.name);
                    setSearch('');
                  }}
                  style={{
                    width: '48%',
                    marginRight: '2%',
                    marginBottom: 10,
                    backgroundColor: colors.white,
                    borderWidth: 1,
                    borderColor:
                      selectedCategory === category.name
                        ? colors.blue
                        : colors.cardBorder,
                    borderRadius: 14,
                    padding: 14,
                  }}
                >
                  <Text style={{ fontSize: 23, marginBottom: 8 }}>
                    {category.icon}
                  </Text>

                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 13,
                      fontWeight: '800',
                    }}
                  >
                    {category.name}
                  </Text>

                  <Text
                    style={{
                      color: colors.blue,
                      fontSize: 11,
                      fontWeight: '700',
                      marginTop: 5,
                    }}
                  >
                    Explorar →
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* BRASIL EM NÚMEROS */}
            <View
              style={{
                backgroundColor: colors.blueLight,
                borderRadius: 17,
                padding: 18,
                marginBottom: 14,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={styles.tag}>
                📈  DADOS E INDICADORES
              </Text>

              <Text
                style={{
                  color: colors.text,
                  fontSize: 19,
                  fontWeight: '900',
                  marginBottom: 7,
                }}
              >
                Brasil em números
              </Text>

              <Text style={styles.muted}>
                Descubra o que os dados oficiais revelam sobre a
                população, a economia, o trabalho e a sociedade.
              </Text>

              <View
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: colors.blue,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  marginTop: 13,
                }}
              >
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: '800',
                    fontSize: 11,
                  }}
                >
                  NOVA ÁREA DO APLICATIVO
                </Text>
              </View>
            </View>

            {/* VOCÊ SABIA */}
            <View
              style={{
                backgroundColor: colors.white,
                borderRadius: 17,
                padding: 18,
                marginBottom: 25,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
            >
              <Text style={styles.tag}>
                💡  CURIOSIDADES
              </Text>

              <Text
                style={{
                  color: colors.text,
                  fontSize: 19,
                  fontWeight: '900',
                  marginBottom: 7,
                }}
              >
                Você sabia?
              </Text>

              <Text style={styles.muted}>
                Descubra curiosidades sobre o Brasil com informações
                baseadas em pesquisas e dados do IBGE.
              </Text>

              <Text
                style={{
                  color: colors.blue,
                  fontSize: 11,
                  fontWeight: '800',
                  marginTop: 13,
                }}
              >
                CONHECIMENTO ALÉM DAS NOTÍCIAS
              </Text>
            </View>

            {/* LISTA DE NOTÍCIAS */}
            <HomeSectionTitle
              title="Últimas notícias"
              subtitle="Acompanhe as publicações oficiais mais recentes."
            />

            <TextInput
              style={styles.search}
              placeholder="Pesquisar notícia..."
              placeholderTextColor={colors.muted}
              value={search}
              onChangeText={setSearch}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryRow}
              contentContainerStyle={{ paddingRight: 10 }}
            >
              {NEWS_CATEGORIES.map(category => {
                const active = selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        active && styles.categoryTextActive,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {!loading && !error && filteredItems.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>⌕</Text>
                <Text style={styles.emptyText}>
                  Nenhuma notícia encontrada.
                </Text>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => openDetails(item)}
          >
            <Text style={styles.tag}>
              {getNewsCategory(item).toUpperCase()}
            </Text>

            <Text style={styles.cardTitle}>
              {item.titulo}
            </Text>

            <Text style={styles.muted}>
              {item.data_publicacao || 'Data não informada'}
            </Text>

            <Text
              style={styles.body}
              numberOfLines={3}
            >
              {item.introducao || ''}
            </Text>

            <Text
              style={{
                color: colors.blue,
                fontWeight: '800',
                marginTop: 13,
              }}
            >
              Ver detalhes →
            </Text>
          </Pressable>
        )}
      />
    </ScreenLayout>
  );
}


// TELA DE DETALHES
function DetailsScreen({ route, navigation }) {
  const { styles } = useAppTheme();

  const noticia = route.params.noticia;

  const openNews = async () => {
    if (!noticia.link) return;

    const url = noticia.link.replace(/^http:/, 'https:');

    try {
      await Linking.openURL(url);
    } catch (e) {
      // O link não pôde ser aberto.
    }
  };

  return (
    <ScreenLayout navigation={navigation} active="Notícias">
      <Header subtitle="DETALHES DA PUBLICAÇÃO" />

      <ScrollView
        style={styles.page}
        contentContainerStyle={{ paddingBottom: 25 }}
      >
        <View style={styles.card}>
          <Text style={styles.tag}>
            PUBLICAÇÃO IBGE
          </Text>

          <Text style={styles.sectionTitle}>
            {noticia.titulo}
          </Text>

          <Text style={styles.muted}>
            {noticia.data_publicacao || 'Data não informada'}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.body}>
            {noticia.introducao || 'Sem introdução disponível.'}
          </Text>
        </View>

        <Button
          title="Abrir notícia completa"
          onPress={openNews}
        />

        <Button
          title="Associar à minha localização"
          secondary
          onPress={() =>
            navigation.navigate('Localização', {
              noticia: {
                id: noticia.id,
                titulo: noticia.titulo,
                data_publicacao: noticia.data_publicacao,
              },
            })
          }
        />
      </ScrollView>
    </ScreenLayout>
  );
}

// TELA DE LOCALIZAÇÃO
function LocationScreen({ route, navigation }) {
  const { styles, colors } = useAppTheme();

  const noticia = route.params?.noticia;

  const [coords, setCoords] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const locate = async () => {
    setBusy(true);
    setMessage('');

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        throw new Error(
          'Permissão de localização não concedida.'
        );
      }

      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!coords || !noticia) return;

    setBusy(true);
    setMessage('');

    try {
      const response = await fetch(`${API}/registros`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          noticiaId: Number(noticia.id),
          titulo: noticia.titulo,
          dataPublicacao: noticia.data_publicacao || '',
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.erro || 'Não foi possível salvar o registro.'
        );
      }

      setMessage('Notícia e localização salvas com sucesso!');
      setCoords(null);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenLayout navigation={navigation} active="Localização">
      <Header subtitle="REGISTRO DE LOCALIZAÇÃO" />

      <ScrollView
        style={styles.page}
        contentContainerStyle={{ paddingBottom: 25 }}
      >
        <Text style={styles.sectionTitle}>
          Minha localização
        </Text>

        <Text style={styles.muted}>
          Registre uma notícia associada às coordenadas atuais
          do seu dispositivo.
        </Text>

        <View style={[styles.card, { marginTop: 18 }]}>
          <Text style={styles.cardTitle}>
            Localização atual
          </Text>

          <Text style={styles.body}>
            A localização só será coletada quando você solicitar
            e autorizar o acesso.
          </Text>

          <Button
            title={
              busy ? 'Aguarde...' : 'Obter localização atual'
            }
            onPress={locate}
            disabled={busy}
          />

          {coords && (
            <View style={styles.coordinateBox}>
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
            <Text style={styles.tag}>
              NOTÍCIA SELECIONADA
            </Text>

            <Text style={styles.cardTitle}>
              {noticia.titulo}
            </Text>

            <Text style={styles.muted}>
              {noticia.data_publicacao || 'Data não informada'}
            </Text>

            <Button
              title={
                busy
                  ? 'Aguarde...'
                  : 'Salvar notícia e localização'
              }
              onPress={save}
              disabled={!coords || busy}
            />
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.body}>
              Para salvar uma localização associada a uma notícia,
              primeiro abra uma notícia e selecione
              "Associar à minha localização".
            </Text>
          </View>
        )}

        {!!message && (
          <View style={styles.card}>
            <Text
              style={{
                color: message.includes('sucesso')
                  ? colors.green
                  : colors.red,
                fontWeight: '700',
              }}
            >
              {message}
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

// TELA DE REGISTROS
function RecordsScreen({ navigation }) {
  const { styles, colors } = useAppTheme();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // FILTROS
  const [searchTitle, setSearchTitle] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deletingLoading, setDeletingLoading] = useState(false);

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

  // APLICA OS FILTROS
  const filteredRecords = records.filter(record => {
    const titleMatches = (record.titulo || '')
      .toLowerCase()
      .includes(searchTitle.toLowerCase().trim());

    const dateMatches = (record.data_publicacao || '')
      .toLowerCase()
      .includes(searchDate.toLowerCase().trim());

    return titleMatches && dateMatches;
  });

  const updateField = (field, value) => {
    setEditing(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  // EDITAR REGISTRO
  const saveEdit = async () => {
    if (!editing || !editing.titulo.trim()) {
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
      setError('Confira os dados informados antes de salvar.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API}/registros/${editing.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            noticiaId,
            titulo: editing.titulo.trim(),
            dataPublicacao: editing.data_publicacao || '',
            latitude,
            longitude,
          }),
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.erro || 'Não foi possível atualizar.'
        );
      }

      setEditing(null);
      await loadRecords();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  // ABRIR CONFIRMAÇÃO DE EXCLUSÃO
  const deleteRecord = record => {
    setDeleteError('');
    setDeleting(record);
  };

  // EXCLUIR REGISTRO
  const confirmDelete = async () => {
    if (!deleting || deletingLoading) return;

    setDeletingLoading(true);
    setDeleteError('');

    try {
      const response = await fetch(
        `${API}/registros/${deleting.id}`,
        {
          method: 'DELETE',
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.erro ||
          json.mensagem ||
          'Não foi possível excluir o registro.'
        );
      }

      setRecords(previous =>
        previous.filter(
          item => String(item.id) !== String(deleting.id)
        )
      );

      setDeleting(null);
    } catch (e) {
      setDeleteError(e.message);
    } finally {
      setDeletingLoading(false);
    }
  };

  return (
    <ScreenLayout navigation={navigation} active="Registros">
      <View style={{ flex: 1 }}>
        <Header subtitle="SUAS NOTÍCIAS REGISTRADAS" />

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            Notícias salvas
          </Text>

          <Text style={styles.muted}>
            Gerencie suas notícias e localizações registradas.
          </Text>

          <TextInput
            style={styles.search}
            placeholder="Pesquisar pelo título..."
            placeholderTextColor={colors.muted}
            value={searchTitle}
            onChangeText={setSearchTitle}
          />

          <TextInput
            style={styles.search}
            placeholder="Filtrar pela data de publicação..."
            placeholderTextColor={colors.muted}
            value={searchDate}
            onChangeText={setSearchDate}
          />

          {(searchTitle || searchDate) && (
            <Pressable
              onPress={() => {
                setSearchTitle('');
                setSearchDate('');
              }}
              style={{ marginBottom: 12 }}
            >
              <Text
                style={{
                  color: colors.blue,
                  fontWeight: '800',
                }}
              >
                Limpar filtros
              </Text>
            </Pressable>
          )}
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

            <Button
              title="Tentar novamente"
              onPress={loadRecords}
            />
          </View>
        ) : (
          <FlatList
            data={filteredRecords}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{
              paddingHorizontal: 18,
              paddingBottom: 20,
            }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>▣</Text>

                <Text style={styles.emptyText}>
                  {records.length === 0
                    ? 'Você ainda não possui notícias salvas. Explore as notícias e registre sua primeira localização!'
                    : 'Nenhum registro encontrado com esses filtros.'}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.tag}>
                  REGISTRO #{item.id}
                </Text>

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
                      data_publicacao: item.data_publicacao || '',
                    })
                  }
                />

                <Button
                  title="Excluir registro"
                  danger
                  onPress={() => deleteRecord(item)}
                />
              </View>
            )}
          />
        )}
      </View>

      {/* JANELA DE EDIÇÃO */}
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
            <Text style={styles.formTitle}>
              Editar registro
            </Text>

            <Text style={styles.label}>
              Título da notícia
            </Text>

            <TextInput
              style={styles.input}
              value={editing?.titulo || ''}
              onChangeText={value =>
                updateField('titulo', value)
              }
              placeholder="Título"
              placeholderTextColor={colors.muted}
            />

            <Text style={styles.label}>
              ID da notícia
            </Text>

            <TextInput
              style={styles.input}
              value={editing?.noticia_id || ''}
              keyboardType="numeric"
              onChangeText={value =>
                updateField('noticia_id', value)
              }
            />

            <Text style={styles.label}>
              Data de publicação
            </Text>

            <TextInput
              style={styles.input}
              value={editing?.data_publicacao || ''}
              onChangeText={value =>
                updateField('data_publicacao', value)
              }
            />

            <Text style={styles.label}>
              Latitude
            </Text>

            <TextInput
              style={styles.input}
              value={editing?.latitude || ''}
              keyboardType="decimal-pad"
              onChangeText={value =>
                updateField('latitude', value)
              }
            />

            <Text style={styles.label}>
              Longitude
            </Text>

            <TextInput
              style={styles.input}
              value={editing?.longitude || ''}
              keyboardType="decimal-pad"
              onChangeText={value =>
                updateField('longitude', value)
              }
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

      {/* JANELA DE CONFIRMAÇÃO DE EXCLUSÃO */}
      <Modal
        visible={!!deleting}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleting(null)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <Text style={styles.formTitle}>
              Excluir registro?
            </Text>

            <Text style={styles.body}>
              Tem certeza de que deseja excluir
              {deleting ? ` "${deleting.titulo}"` : ''}?
              {'\n\n'}
              Essa ação não poderá ser desfeita.
            </Text>

            {!!deleteError && (
              <Text
                style={{
                  color: colors.red,
                  marginTop: 12,
                }}
              >
                {deleteError}
              </Text>
            )}

            <Button
              title={
                deletingLoading
                  ? 'Excluindo...'
                  : 'Sim, excluir'
              }
              danger
              onPress={confirmDelete}
              disabled={deletingLoading}
            />

            <Button
              title="Cancelar"
              secondary
              onPress={() => setDeleting(null)}
              disabled={deletingLoading}
            />
          </View>
        </View>
      </Modal>
    </ScreenLayout>
  );
}

// TELA DE PERFIL
function ProfileScreen({ navigation }) {
  const { styles, colors } = useAppTheme();

  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('Usuário do IBGE News');
  const [message, setMessage] = useState('');

  const saveProfile = () => {
    const cleanName = name.trim();

    if (!cleanName) {
      setMessage('Digite um nome antes de salvar.');
      return;
    }

    setSavedName(cleanName);
    setMessage('Nome atualizado nesta sessão!');
  };

  return (
    <ScreenLayout navigation={navigation} active="Perfil">
      <Header subtitle="SEU ESPAÇO NO IBGE NEWS" />

      <ScrollView
        style={styles.page}
        contentContainerStyle={{ paddingBottom: 25 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.profileHero}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>👤</Text>
          </View>

          <Text style={styles.profileName}>
            {savedName}
          </Text>

          <Text style={styles.profileCaption}>
            Bem-vindo(a) ao IBGE News
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Meu perfil
        </Text>

        <Text style={styles.muted}>
          Personalize como seu nome aparece nesta tela.
        </Text>

        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.label}>
            Nome de exibição
          </Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={value => {
              setName(value);
              setMessage('');
            }}
            placeholder="Digite seu nome"
            placeholderTextColor={colors.muted}
            maxLength={40}
          />

          <Button
            title="Salvar nome"
            onPress={saveProfile}
          />

          {!!message && (
            <Text
              style={{
                color: message.includes('atualizado')
                  ? colors.green
                  : colors.red,
                marginTop: 12,
                fontWeight: '700',
              }}
            >
              {message}
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Sobre o aplicativo
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            IBGE News
          </Text>

          <Text style={styles.body}>
            O IBGE News reúne notícias oficiais do Instituto Brasileiro
            de Geografia e Estatística em uma interface simples e
            organizada, facilitando o acesso à informação.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.tag}>
            RECURSOS DISPONÍVEIS
          </Text>

          <View style={styles.profileFeature}>
            <Text style={styles.profileFeatureIcon}>📰</Text>
            <Text style={styles.profileFeatureText}>
              Notícias atualizadas do IBGE
            </Text>
          </View>

          <View style={styles.profileFeature}>
            <Text style={styles.profileFeatureIcon}>🔎</Text>
            <Text style={styles.profileFeatureText}>
              Pesquisa e categorias de notícias
            </Text>
          </View>

          <View style={styles.profileFeature}>
            <Text style={styles.profileFeatureIcon}>📍</Text>
            <Text style={styles.profileFeatureText}>
              Registro de notícias com localização
            </Text>
          </View>

          <View style={styles.profileFeature}>
            <Text style={styles.profileFeatureIcon}>🗂️</Text>
            <Text style={styles.profileFeatureText}>
              Consulta, edição e exclusão de registros
            </Text>
          </View>

          <View
            style={[
              styles.profileFeature,
              { borderBottomWidth: 0 },
            ]}
          >
            <Text style={styles.profileFeatureIcon}>🌙</Text>
            <Text style={styles.profileFeatureText}>
              Modo claro e modo escuro
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.tag}>
            INFORMAÇÕES
          </Text>

          <Text style={styles.body}>
            Versão: 1.0.0
          </Text>

          <Text style={[styles.muted, { marginTop: 8 }]}>
            Projeto acadêmico desenvolvido com React Native, Expo e
            uma API própria para gerenciamento dos registros.
          </Text>

          <Text style={[styles.muted, { marginTop: 12 }]}>
            As notícias são consultadas diretamente na API oficial
            de notícias do IBGE.
          </Text>
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

// APLICATIVO E NAVEGAÇÃO
export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  const colors = darkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        darkMode,
        setDarkMode,
      }}
    >
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Notícias"
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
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

          <Stack.Screen
            name="Perfil"
            component={ProfileScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeContext.Provider>
  );
}

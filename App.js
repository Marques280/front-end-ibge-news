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
  'https://servicodados.ibge.gov.br/api/v3/noticias/?qtd=100&page=1&tipo=noticia';

const LOCALIDADES_URL =
  'https://servicodados.ibge.gov.br/api/v1/localidades';

const POPULATION_URL =
  'https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N1[all]';

// NORMALIZAÇÃO DE TEXTO
function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// CLASSIFICAÇÃO DAS NOTÍCIAS
function getNewsCategory(item) {
  const editorias = Array.isArray(item.editorias)
    ? item.editorias
        .map(editoria => {
          if (typeof editoria === 'string') return editoria;

          return [
            editoria?.nome,
            editoria?.titulo,
            editoria?.descricao,
            editoria?.editoria,
          ].filter(Boolean).join(' ');
        })
        .join(' ')
    : String(item.editorias || item.editoria || '');

  const content = normalizeText([
    editorias,
    item.titulo,
    item.introducao,
    item.produto,
    item.tema,
    item.assunto,
  ].filter(Boolean).join(' '));

  if (
    /geociencias|territorio|cartografia|cartografico|mapa|mapeamento|geografia|relevo|solo|coordenadas/.test(content)
  ) {
    return 'Geociências';
  }

  if (
    /meio ambiente|meio-ambiente|ambiental|desmat|biodivers|clima|climatico|mudancas climaticas|aquecimento global|queimada|incendio florestal|sustentabilidade|preservacao|conservacao|bioma|floresta|amazonia|cerrado|pantanal|mata atlantica|caatinga|pampa|recursos naturais|vegetacao|fauna|flora|poluicao|ecolog|emissao de gases|efeito estufa|uso da terra|uso do solo|rios|bacias hidrograficas|recursos hidricos|agua|seca|estiagem|chuva|enchente|inundacao|lixo|residuos|reciclagem|energia renovavel|unidades de conservacao|parques nacionais|desertificacao/.test(content)
  ) {
    return 'Meio ambiente';
  }

  if (
    /economia|economico|inflacao|pib|industria|comercio|agropecuaria|producao economica|mercado|rendimento|precos|servicos|empresas|exportacao|importacao/.test(content)
  ) {
    return 'Economia';
  }

  if (
    /social|populacao|saude|educacao|cultura|moradia|trabalho|emprego|familia|demografia|escolaridade|habitacao|desigualdade|rendimento domiciliar/.test(content)
  ) {
    return 'Sociedade';
  }

  return 'Geral';
}

const ThemeContext = createContext(null);

// CORES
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

// ESTILOS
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
    profileStat: {
      flex: 1,
      backgroundColor: colors.blueLight,
      borderRadius: 13,
      padding: 14,
      marginHorizontal: 4,
      alignItems: 'center',
    },
    profileStatNumber: {
      color: colors.blue,
      fontSize: 25,
      fontWeight: '900',
    },
    profileStatLabel: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: '700',
      marginTop: 4,
      textAlign: 'center',
    },
    preferenceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
    },
  });
}

function useAppTheme() {
  const theme = useContext(ThemeContext);

  const darkMode = theme?.darkMode || false;
  const setDarkMode = theme?.setDarkMode;
  const colors = darkMode ? darkColors : lightColors;

  const styles = useMemo(
    () => createStyles(colors),
    [darkMode]
  );

  return { darkMode, setDarkMode, colors, styles };
}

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

function Header({ subtitle }) {
  const { darkMode, setDarkMode, styles } = useAppTheme();

  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.headerTitle}>IBGE News</Text>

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

      <Text style={styles.headerSubtitle}>{subtitle}</Text>
    </View>
  );
}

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

function ScreenLayout({ navigation, active, children }) {
  const { styles } = useAppTheme();

  return (
    <View style={styles.screen}>
      <View style={{ flex: 1 }}>
        {children}
      </View>

      <BottomNav navigation={navigation} active={active} />
    </View>
  );
}

// TELA INICIAL
function NewsScreen({ navigation }) {
  const { styles, colors } = useAppTheme();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [regions, setRegions] = useState([]);
  const [states, setStates] = useState([]);
  const [municipalities, setMunicipalities] = useState([]);

  const [population, setPopulation] = useState(null);
  const [populationYear, setPopulationYear] = useState('');
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState('');

  const [curiosityIndex, setCuriosityIndex] = useState(0);
  const [activeModal, setActiveModal] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');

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

  const loadBrazilData = async () => {
    setGeoLoading(true);
    setGeoError('');

    try {
      const responses = await Promise.all([
        fetch(`${LOCALIDADES_URL}/regioes`),
        fetch(`${LOCALIDADES_URL}/estados`),
        fetch(`${LOCALIDADES_URL}/municipios`),
        fetch(POPULATION_URL),
      ]);

      if (responses.some(response => !response.ok)) {
        throw new Error('Não foi possível carregar os indicadores do IBGE.');
      }

      const [
        regionsData,
        statesData,
        municipalitiesData,
        populationData,
      ] = await Promise.all(
        responses.map(response => response.json())
      );

      setRegions(Array.isArray(regionsData) ? regionsData : []);
      setStates(Array.isArray(statesData) ? statesData : []);
      setMunicipalities(
        Array.isArray(municipalitiesData) ? municipalitiesData : []
      );

      const populationSeries =
        populationData?.[0]?.resultados?.[0]?.series?.[0]?.serie;

      if (populationSeries) {
        const years = Object.keys(populationSeries)
          .filter(year => /^\d{4}$/.test(year))
          .sort();

        const latestYear = years[years.length - 1];

        if (latestYear) {
          setPopulation(populationSeries[latestYear]);
          setPopulationYear(latestYear);
        }
      }
    } catch (e) {
      setGeoError(e.message);
    } finally {
      setGeoLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
    loadBrazilData();
  }, []);

  const formatNumber = value => {
    if (value === null || value === undefined || value === '') {
      return 'Não disponível';
    }

    return Number(value).toLocaleString('pt-BR');
  };

  const featuredNews = items[0];

  const openDetails = item => {
    navigation.navigate('Detalhes', {
      noticia: item,
    });
  };

  const curiosities = [
    {
      icon: '🌎',
      title: 'Um país dividido em regiões',
      text: `O Brasil possui ${regions.length || 5} grandes regiões geográficas: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.`,
      source: 'IBGE — Divisão Regional do Brasil',
    },
    {
      icon: '🏛️',
      title: 'Unidades da Federação',
      text: `O Brasil possui ${states.length || 27} unidades da Federação, incluindo os 26 estados e o Distrito Federal.`,
      source: 'IBGE — API de Localidades',
    },
    {
      icon: '🏙️',
      title: 'Milhares de municípios',
      text: `A base de localidades do IBGE reúne ${formatNumber(municipalities.length)} municípios brasileiros.`,
      source: 'IBGE — API de Localidades',
    },
  ];

  const currentCuriosity =
    curiosities[curiosityIndex % curiosities.length];

  const openTopic = category => {
    setSelectedTopic(category);
    setActiveModal('assunto');
  };

  const topicItems = items.filter(
    item => getNewsCategory(item) === selectedTopic
  );

  const SectionTitle = ({ title, subtitle }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!subtitle && (
        <Text style={styles.muted}>{subtitle}</Text>
      )}
    </View>
  );

  return (
    <ScreenLayout navigation={navigation} active="Notícias">
      <Header subtitle="INFORMAÇÃO OFICIAL PARA ENTENDER O BRASIL" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 22,
          paddingBottom: 30,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              loadNews(true);
              loadBrazilData();
            }}
            colors={[colors.blue]}
          />
        }
      >
        {/* APRESENTAÇÃO */}
        <View
          style={{
            backgroundColor: colors.navy,
            borderRadius: 20,
            padding: 22,
            marginBottom: 26,
          }}
        >
          <Text
            style={{
              color: '#8FC5FA',
              fontSize: 11,
              fontWeight: '900',
              letterSpacing: 1.5,
              marginBottom: 12,
            }}
          >
            IBGE NEWS
          </Text>

          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 26,
              fontWeight: '900',
              lineHeight: 34,
              marginBottom: 10,
            }}
          >
            Conheça o Brasil por novos dados.
          </Text>

          <Text
            style={{
              color: '#D5E4F2',
              fontSize: 14,
              lineHeight: 23,
            }}
          >
            Informações oficiais, indicadores e curiosidades
            para compreender melhor a realidade brasileira.
          </Text>
        </View>

        {/* DESTAQUE DA SEMANA */}
        <SectionTitle
          title="Destaque da semana"
          subtitle="Uma publicação recente selecionada do IBGE."
        />

        {loading ? (
          <View style={[styles.card, { alignItems: 'center' }]}>
            <ActivityIndicator color={colors.blue} />
            <Text style={[styles.muted, { marginTop: 10 }]}>
              Carregando publicação...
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
            style={[
              styles.card,
              {
                borderLeftWidth: 5,
                borderLeftColor: colors.blue,
              },
            ]}
          >
            <Text style={styles.tag}>
              ✦ PUBLICAÇÃO EM DESTAQUE
            </Text>

            <Text style={styles.cardTitle}>
              {featuredNews.titulo}
            </Text>

            <Text style={styles.muted}>
              {featuredNews.data_publicacao || 'Data não informada'}
            </Text>

            <Text
              style={[styles.body, { marginTop: 12 }]}
              numberOfLines={4}
            >
              {featuredNews.introducao || ''}
            </Text>

            <Text
              style={{
                color: colors.blue,
                fontWeight: '900',
                marginTop: 14,
              }}
            >
              Ler publicação completa →
            </Text>
          </Pressable>
        ) : (
          <View style={styles.card}>
            <Text style={styles.muted}>
              Nenhuma publicação disponível no momento.
            </Text>
          </View>
        )}

        {/* INDICADORES */}
        <View style={{ marginTop: 15 }}>
          <SectionTitle
            title="Brasil em números"
            subtitle="Indicadores consultados nas APIs oficiais do IBGE."
          />
        </View>

        <View
          style={{
            backgroundColor: colors.white,
            borderRadius: 17,
            padding: 18,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.cardBorder,
          }}
        >
          <Text style={styles.tag}>
            👥 POPULAÇÃO ESTIMADA
          </Text>

          {geoLoading ? (
            <ActivityIndicator
              color={colors.blue}
              style={{ marginVertical: 12 }}
            />
          ) : (
            <Text
              style={{
                color: colors.text,
                fontSize: 29,
                fontWeight: '900',
                marginVertical: 8,
              }}
            >
              {population
                ? formatNumber(population)
                : 'Indisponível'}
            </Text>
          )}

          <Text style={styles.muted}>
            {populationYear
              ? `Estimativa referente a ${populationYear}.`
              : 'Estimativa populacional consultada na API do IBGE.'}
          </Text>

          <View style={styles.divider} />

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 23,
                  fontWeight: '900',
                  color: colors.blue,
                }}
              >
                {geoLoading ? '—' : regions.length}
              </Text>
              <Text style={styles.muted}>Regiões</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 23,
                  fontWeight: '900',
                  color: colors.blue,
                }}
              >
                {geoLoading ? '—' : states.length}
              </Text>
              <Text style={styles.muted}>UFs</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 23,
                  fontWeight: '900',
                  color: colors.blue,
                }}
              >
                {geoLoading
                  ? '—'
                  : formatNumber(municipalities.length)}
              </Text>
              <Text style={styles.muted}>Municípios</Text>
            </View>
          </View>

          {!!geoError && (
            <Text
              style={{
                color: colors.red,
                marginTop: 12,
                fontSize: 12,
              }}
            >
              {geoError}
            </Text>
          )}

          <Button
            title="Ver todos os indicadores"
            secondary
            onPress={() => setActiveModal('indicadores')}
          />
        </View>

        {/* CURIOSIDADES */}
        <View style={{ marginTop: 18 }}>
          <SectionTitle
            title="Curiosidades"
            subtitle="Descubra fatos interessantes sobre o Brasil."
          />
        </View>

        <View
          style={{
            backgroundColor: colors.blueLight,
            borderRadius: 17,
            padding: 19,
            marginBottom: 26,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={{ fontSize: 29, marginBottom: 12 }}>
            {currentCuriosity.icon}
          </Text>

          <Text
            style={{
              fontSize: 18,
              color: colors.text,
              fontWeight: '900',
              marginBottom: 8,
            }}
          >
            {currentCuriosity.title}
          </Text>

          <Text style={styles.body}>
            {currentCuriosity.text}
          </Text>

          <Text
            style={[
              styles.muted,
              { marginTop: 12, fontSize: 11 },
            ]}
          >
            Fonte: {currentCuriosity.source}
          </Text>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 16,
            }}
          >
            <Text style={styles.muted}>
              {curiosityIndex + 1} de {curiosities.length}
            </Text>

            <Pressable
              onPress={() =>
                setCuriosityIndex(
                  previous => (previous + 1) % curiosities.length
                )
              }
              style={{
                backgroundColor: colors.blue,
                borderRadius: 9,
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontWeight: '900',
                }}
              >
                Próxima curiosidade →
              </Text>
            </Pressable>
          </View>
        </View>

        {/* EXPLORAR ASSUNTOS */}
        <SectionTitle
          title="Explore assuntos"
          subtitle="Escolha um tema para encontrar publicações relacionadas."
        />

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          {[
            {
              name: 'Economia',
              icon: '📊',
              description: 'Atividade econômica, produção e indicadores.',
            },
            {
              name: 'Sociedade',
              icon: '👥',
              description: 'População, educação, saúde e trabalho.',
            },
            {
              name: 'Geociências',
              icon: '🌎',
              description: 'Território, mapas e características geográficas.',
            },
            {
              name: 'Meio ambiente',
              icon: '🌿',
              description: 'Natureza, clima e sustentabilidade.',
            },
          ].map(category => (
            <Pressable
              key={category.name}
              onPress={() => openTopic(category.name)}
              style={{
                width: '48%',
                marginRight: '2%',
                marginBottom: 10,
                backgroundColor: colors.white,
                borderWidth: 1,
                borderColor: colors.cardBorder,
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
                  fontWeight: '900',
                  marginBottom: 6,
                }}
              >
                {category.name}
              </Text>

              <Text style={styles.muted}>
                {category.description}
              </Text>

              <Text
                style={{
                  color: colors.blue,
                  fontSize: 11,
                  fontWeight: '800',
                  marginTop: 10,
                }}
              >
                Explorar assunto →
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* MODAL DE INDICADORES */}
      <Modal
        visible={activeModal === 'indicadores'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveModal('')}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.formTitle}>
                Brasil em números
              </Text>

              <Text style={styles.muted}>
                Indicadores consultados nas APIs oficiais do IBGE.
              </Text>

              {[
                {
                  label: 'População estimada',
                  value: population
                    ? formatNumber(population)
                    : 'Indisponível',
                  detail: populationYear
                    ? `Ano de referência: ${populationYear}`
                    : 'Estimativa do IBGE',
                  icon: '👥',
                },
                {
                  label: 'Grandes regiões',
                  value: formatNumber(regions.length),
                  detail: 'Divisão regional brasileira',
                  icon: '🌎',
                },
                {
                  label: 'Unidades da Federação',
                  value: formatNumber(states.length),
                  detail: 'Estados e Distrito Federal',
                  icon: '🏛️',
                },
                {
                  label: 'Municípios',
                  value: formatNumber(municipalities.length),
                  detail: 'Localidades cadastradas pelo IBGE',
                  icon: '🏙️',
                },
              ].map(indicator => (
                <View
                  key={indicator.label}
                  style={[
                    styles.card,
                    { marginTop: 14, marginBottom: 0 },
                  ]}
                >
                  <Text style={styles.tag}>
                    {indicator.icon} {indicator.label.toUpperCase()}
                  </Text>

                  <Text
                    style={{
                      color: colors.blue,
                      fontSize: 25,
                      fontWeight: '900',
                      marginVertical: 5,
                    }}
                  >
                    {indicator.value}
                  </Text>

                  <Text style={styles.muted}>
                    {indicator.detail}
                  </Text>
                </View>
              ))}

              {!!geoError && (
                <Text
                  style={{
                    color: colors.red,
                    marginTop: 12,
                  }}
                >
                  {geoError}
                </Text>
              )}

              <Text style={[styles.muted, { marginTop: 15 }]}>
                Fonte: Instituto Brasileiro de Geografia e Estatística
                (IBGE). Os valores são consultados nas APIs oficiais.
              </Text>

              <Button
                title="Atualizar indicadores"
                onPress={loadBrazilData}
                disabled={geoLoading}
              />

              <Button
                title="Fechar"
                secondary
                onPress={() => setActiveModal('')}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL DE EXPLORAÇÃO DE ASSUNTOS */}
      <Modal
        visible={activeModal === 'assunto'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveModal('')}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalCard}>
            <Text style={styles.formTitle}>
              {selectedTopic}
            </Text>

            <Text style={styles.muted}>
              Publicações do IBGE relacionadas a este assunto.
            </Text>

            {loading ? (
              <ActivityIndicator
                color={colors.blue}
                size="large"
                style={{ margin: 25 }}
              />
            ) : error ? (
              <Text
                style={{
                  color: colors.red,
                  marginTop: 15,
                }}
              >
                {error}
              </Text>
            ) : topicItems.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>⌕</Text>
                <Text style={styles.emptyText}>
                  Não encontramos publicações classificadas nesta
                  categoria entre as notícias carregadas. Atualize
                  as publicações para tentar novamente.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={{ maxHeight: 420, marginTop: 12 }}
              >
                {topicItems.map((item, index) => (
                  <Pressable
                    key={String(item.id || index)}
                    onPress={() => {
                      setActiveModal('');
                      openDetails(item);
                    }}
                    style={[
                      styles.card,
                      { marginBottom: 10 },
                    ]}
                  >
                    <Text style={styles.tag}>
                      {selectedTopic.toUpperCase()}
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
                        fontWeight: '900',
                        marginTop: 10,
                      }}
                    >
                      Ler publicação →
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}

            <Button
              title="Fechar"
              secondary
              onPress={() => setActiveModal('')}
            />
          </View>
        </View>
      </Modal>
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
          <Text style={styles.tag}>PUBLICAÇÃO IBGE</Text>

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
            <Text style={styles.tag}>NOTÍCIA SELECIONADA</Text>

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
              primeiro abra uma publicação e selecione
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

  const deleteRecord = record => {
    setDeleteError('');
    setDeleting(record);
  };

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
        {/* BOTÃO VOLTAR */}
        <View
          style={{
            paddingHorizontal: 18,
            paddingTop: 12,
            backgroundColor: colors.navy,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar para a tela anterior"
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Notícias');
              }
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'flex-start',
              paddingVertical: 9,
              paddingHorizontal: 13,
              borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.15)',
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: 22,
                fontWeight: '800',
                marginRight: 7,
              }}
            >
              ←
            </Text>

            <Text
              style={{
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: '800',
              }}
            >
              Voltar
            </Text>
          </Pressable>
        </View>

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
                    ? 'Você ainda não possui notícias salvas. Explore as publicações e registre sua primeira localização!'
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

            <Text style={styles.label}>Título da notícia</Text>

            <TextInput
              style={styles.input}
              value={editing?.titulo || ''}
              onChangeText={value => updateField('titulo', value)}
              placeholder="Título"
              placeholderTextColor={colors.muted}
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

      {/* JANELA DE EXCLUSÃO */}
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
  const {
    styles,
    colors,
    darkMode,
    setDarkMode,
  } = useAppTheme();

  const [name, setName] = useState('');
  const [savedName, setSavedName] = useState('Usuário do IBGE News');
  const [message, setMessage] = useState('');

  const [recordsCount, setRecordsCount] = useState(0);
  const [recordsLoading, setRecordsLoading] = useState(true);
  const [recordsError, setRecordsError] = useState('');

  // Consulta os registros reais salvos no backend
  const loadProfileActivity = async () => {
    setRecordsLoading(true);
    setRecordsError('');

    try {
      const response = await fetch(`${API}/registros`);

      if (!response.ok) {
        throw new Error('Não foi possível consultar sua atividade.');
      }

      const data = await response.json();

      setRecordsCount(Array.isArray(data) ? data.length : 0);
    } catch (e) {
      setRecordsError(e.message);
    } finally {
      setRecordsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfileActivity();
    }, [])
  );

  const saveProfile = () => {
    const cleanName = name.trim();

    if (!cleanName) {
      setMessage('Digite um nome antes de salvar.');
      return;
    }

    setSavedName(cleanName);
    setName('');
    setMessage('Nome atualizado nesta sessão!');
  };

  return (
    <ScreenLayout navigation={navigation} active="Perfil">
      <Header subtitle="SEU ESPAÇO NO IBGE NEWS" />

      <ScrollView
        style={styles.page}
        contentContainerStyle={{ paddingBottom: 30 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* INFORMAÇÕES DO USUÁRIO */}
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

          <Text
            style={{
              color: '#C9D9E8',
              fontSize: 11,
              marginTop: 12,
            }}
          >
            Seu espaço de informação e descoberta.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Meu perfil</Text>

        <Text style={styles.muted}>
          Personalize o nome que aparece na sua área de perfil.
        </Text>

        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.label}>Nome de exibição</Text>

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

          <Text
            style={[
              styles.muted,
              { marginTop: 10, fontSize: 11 },
            ]}
          >
            O nome é mantido enquanto esta sessão do aplicativo
            estiver aberta.
          </Text>
        </View>

        {/* MINHA ATIVIDADE */}
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Minha atividade</Text>

          <Text style={styles.muted}>
            Acompanhe seus registros realizados no IBGE News.
          </Text>
        </View>

        <View style={[styles.card, { marginTop: 14 }]}>
          <View
            style={{
              flexDirection: 'row',
              marginHorizontal: -4,
            }}
          >
            <View style={styles.profileStat}>
              <Text style={styles.profileStatNumber}>
                {recordsLoading ? '—' : recordsCount}
              </Text>

              <Text style={styles.profileStatLabel}>
                Registros salvos
              </Text>
            </View>

            <View style={styles.profileStat}>
              <Text style={styles.profileStatNumber}>4</Text>

              <Text style={styles.profileStatLabel}>
                Áreas do aplicativo
              </Text>
            </View>
          </View>

          {!!recordsError && (
            <Text
              style={{
                color: colors.red,
                fontSize: 12,
                marginTop: 12,
              }}
            >
              {recordsError}
            </Text>
          )}

          <Button
            title="Ver minhas notícias salvas"
            secondary
            onPress={() => navigation.navigate('Registros')}
          />

          <Button
            title="Atualizar atividade"
            onPress={loadProfileActivity}
            disabled={recordsLoading}
          />
        </View>

        {/* PREFERÊNCIAS */}
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Preferências</Text>

          <Text style={styles.muted}>
            Ajuste a aparência do aplicativo.
          </Text>
        </View>

        <View style={[styles.card, { marginTop: 14 }]}>
          <View style={styles.preferenceRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.cardTitle}>
                {darkMode ? 'Modo escuro' : 'Modo claro'}
              </Text>

              <Text style={styles.muted}>
                {darkMode
                  ? 'A aparência escura está ativada.'
                  : 'A aparência clara está ativada.'}
              </Text>
            </View>

            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: darkMode }}
              onPress={() => setDarkMode(previous => !previous)}
              style={{
                backgroundColor: darkMode ? colors.blue : colors.border,
                width: 58,
                height: 32,
                borderRadius: 20,
                padding: 4,
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  alignSelf: darkMode ? 'flex-end' : 'flex-start',
                }}
              />
            </Pressable>
          </View>

          <View style={styles.divider} />

          <Text style={styles.muted}>
            Você também pode alternar o tema pelo botão no cabeçalho
            das telas.
          </Text>
        </View>

        {/* SOBRE O APLICATIVO */}
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>
            Sobre o aplicativo
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.tag}>IBGE NEWS</Text>

          <Text style={styles.cardTitle}>
            Informação para conhecer melhor o Brasil.
          </Text>

          <Text style={styles.body}>
            O IBGE News é uma plataforma de informação e descoberta
            sobre o Brasil. Reúne publicações oficiais, indicadores
            e curiosidades, aproximando os dados do IBGE do cotidiano
            das pessoas.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.tag}>RECURSOS DISPONÍVEIS</Text>

          {[
            ['📰', 'Publicação em destaque do IBGE'],
            ['🔎', 'Exploração de assuntos e categorias'],
            ['📊', 'Indicadores e dados brasileiros'],
            ['💡', 'Curiosidades baseadas em dados'],
            ['📍', 'Registro de publicações com localização'],
            ['🗂️', 'Consulta, edição e exclusão de registros'],
            ['🌙', 'Modo claro e modo escuro'],
          ].map(([icon, label]) => (
            <View key={label} style={styles.profileFeature}>
              <Text style={styles.profileFeatureIcon}>{icon}</Text>
              <Text style={styles.profileFeatureText}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.tag}>INFORMAÇÕES DO PROJETO</Text>

          <Text style={styles.body}>
            Versão: 1.0.0
          </Text>

          <Text style={[styles.muted, { marginTop: 8 }]}>
            Projeto acadêmico desenvolvido com React Native,
            Expo e uma API própria para gerenciamento dos registros.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Fontes de informação</Text>

          <Text style={styles.muted}>
            As publicações, localidades e indicadores são consultados
            nas APIs oficiais do Instituto Brasileiro de Geografia e
            Estatística (IBGE).
          </Text>

          <Button
            title="Acessar o portal do IBGE"
            secondary
            onPress={() =>
              Linking.openURL('https://www.ibge.gov.br/')
            }
          />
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

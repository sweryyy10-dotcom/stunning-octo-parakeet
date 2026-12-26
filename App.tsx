import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type Source = { platform: 'YouTube' | 'Twitch'; kind: string };

const RULES: [RegExp, Source][] = [
  [/^youtube\.com\/live\/[\w-]{11}/i, { platform: 'YouTube', kind: 'трансляция или её запись' }],
  [/^(youtube\.com\/watch\?(.*&)?v=|youtu\.be\/)[\w-]{11}/i, { platform: 'YouTube', kind: 'видео' }],
  [/^youtube\.com\/shorts\/[\w-]{11}/i, { platform: 'YouTube', kind: 'Shorts' }],
  [/^youtube\.com\/(@[^/?#\s]+|(channel|c|user)\/[^/?#\s]+)/i, { platform: 'YouTube', kind: 'канал' }],
  [/^twitch\.tv\/(videos|\w+\/(v|video))\/\d+/i, { platform: 'Twitch', kind: 'запись стрима (VOD)' }],
  [/^(clips\.twitch\.tv\/[\w-]+|twitch\.tv\/\w+\/clip\/[\w-]+)/i, { platform: 'Twitch', kind: 'клип' }],
  [/^twitch\.tv\/\w+(\/(videos|clips|about|schedule))?\/?($|\?)/i, { platform: 'Twitch', kind: 'канал' }],
];

function detect(link: string): Source | null {
  // Берём саму ссылку, даже если вместе с ней вставили текст
  const clean = link.match(
    /(?:^|\s)(?:https?:\/\/)?(?:(?:www|m|go)\.)?((?:clips\.twitch\.tv|twitch\.tv|youtube\.com|youtu\.be)\/\S*)/i,
  )?.[1] ?? '';
  return RULES.find(([rule]) => rule.test(clean))?.[1] ?? null;
}

export default function App() {
  const [link, setLink] = useState('');
  const [checked, setChecked] = useState(false);
  const source = detect(link);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={s.screen}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.title}>AI CLIPPER</Text>
          <Text style={s.muted}>Вставьте ссылку на свой стрим или канал</Text>

          <TextInput
            style={s.input}
            value={link}
            onChangeText={(text) => { setLink(text); setChecked(false); }}
            placeholder="https://twitch.tv/…"
            placeholderTextColor="#6B7199"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable
            style={({ pressed }) => [s.button, pressed && s.pressed]}
            onPress={() => setChecked(true)}
          >
            <Text style={s.buttonText}>Проверить ссылку</Text>
          </Pressable>

          {checked && (
            <View style={s.card}>
              <Text style={s.cardTitle}>
                {source ? `${source.platform}: ${source.kind}` : 'Ссылка не распознана'}
              </Text>
              <Text style={s.muted}>
                {source
                  ? 'Обработка видео пока в разработке.'
                  : 'Нужна ссылка на YouTube или Twitch.'}
              </Text>
            </View>
          )}

          <View style={s.card}>
            <Text style={s.cardTitle}>Что уже работает</Text>
            <Text style={s.muted}>Определение платформы по ссылке.</Text>
            <Text style={s.muted}>Сервер, AI и автопубликация пока в разработке.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#080A1A' },
  content: { padding: 20, gap: 14 },
  title: { color: '#FFFFFF', fontSize: 34, fontWeight: '800' },
  muted: { color: '#A4A9CC', fontSize: 15, lineHeight: 22 },
  input: {
    backgroundColor: '#12163A', color: '#FFFFFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#2A2F66', padding: 14, fontSize: 16,
  },
  button: { backgroundColor: '#7C4DFF', borderRadius: 12, padding: 16, alignItems: 'center' },
  pressed: { opacity: 0.7 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  card: { backgroundColor: '#12163A', borderRadius: 16, padding: 16, gap: 6 },
  cardTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});

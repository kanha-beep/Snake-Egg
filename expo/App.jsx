import React, {useState} from 'react';
import {ActivityIndicator, SafeAreaView, StyleSheet, Text, View} from 'react-native';
import {WebView} from 'react-native-webview';

// Set EXPO_PUBLIC_GAME_URL to the LAN address of the Next.js server.
const gameUrl=process.env.EXPO_PUBLIC_GAME_URL;
export default function App(){
  const [error,setError]=useState(false);
  return <SafeAreaView style={styles.screen}>
    {!gameUrl || error ? <View style={styles.center}>
      <Text style={styles.title}>Heart Snake</Text>
      <Text style={styles.text}>{error ? 'Cannot connect to the game. Check your network and game URL.' : 'Set EXPO_PUBLIC_GAME_URL in expo/.env to your computer’s LAN game address.'}</Text>
      {error && <Text style={styles.link} onPress={()=>setError(false)}>Retry</Text>}
    </View> : <WebView source={{uri:gameUrl}} onError={()=>setError(true)}
      javaScriptEnabled domStorageEnabled startInLoadingState
      renderLoading={()=> <View style={styles.center}><ActivityIndicator color="#f3a1a6"/></View>}
      style={styles.screen}/>}
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:'#18121e'},
  center:{flex:1,justifyContent:'center',alignItems:'center',padding:24},
  title:{color:'#f3a1a6',fontSize:32,fontWeight:'700'},
  text:{color:'#fff0f4',textAlign:'center',marginTop:12},
  link:{color:'#ef3b9e',marginTop:20,fontSize:18}
});

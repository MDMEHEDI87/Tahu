package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val RomanticColorScheme = darkColorScheme(
  primary = ChampagneGold,
  onPrimary = DeepWood,
  secondary = RoseRed,
  onSecondary = WarmIvory,
  tertiary = DeepBurgundy,
  onTertiary = WarmIvory,
  background = DeepWood,
  onBackground = WarmIvory,
  surface = DarkWood,
  onSurface = WarmIvory,
  surfaceVariant = VintageBrown,
  onSurfaceVariant = AntiqueParchment,
)

@Composable
fun MyApplicationTheme(
  content: @Composable () -> Unit,
) {
  MaterialTheme(
    colorScheme = RomanticColorScheme,
    typography = Typography,
    content = content,
  )
}

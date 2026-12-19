// Connect the potentiometer wiper to A0, and its outer pins to GND and
// the board's analog-safe supply. For classic 5V Uno/Nano, use 5V.
// Upload this sketch, then CLOSE Serial Monitor before connecting the web page.
const int POT_PIN = A0;
float filteredValue = 0;
int lastSent = -100;
unsigned long lastHeartbeat = 0;

void setup() {
  Serial.begin(115200);
  filteredValue = analogRead(POT_PIN);
}

void loop() {
  long total = 0;
  for (int i = 0; i < 8; i++) {
    total += analogRead(POT_PIN);
  }
  const float average = total / 8.0;
  filteredValue += 0.25 * (average - filteredValue);
  const int value = (int)(filteredValue + 0.5);
  const unsigned long now = millis();
  if (abs(value - lastSent) >= 2 || now - lastHeartbeat >= 500) {
    Serial.println(value);
    lastSent = value;
    lastHeartbeat = now;
  }
  delay(30);
}

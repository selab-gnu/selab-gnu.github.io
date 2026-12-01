// Arduino Nano (ATmega328P). Set useDistanceSensor after wiring HC-SR04.
// Serial checkpoints are a development interface for a future location reader.
constexpr bool useDistanceSensor = false;
constexpr byte triggerPin = 4;
constexpr byte echoPin = 7;
constexpr byte motorPwmPin = 5;
constexpr byte motorDirectionPin = 8;
constexpr unsigned int stopDistanceCm = 60;  // Bench-test starting point.
constexpr unsigned int clearDistanceCm = 75;

const char checkpoints[] = "ABC";
const char* const instructions[] = {"LEFT", "RIGHT", "ARRIVED"};
byte nextCheckpoint = 0;
bool obstacle = false;
bool routeFault = false;

enum class Pattern : byte { Quiet, Left, Right, Arrived, Stop };
Pattern pattern = Pattern::Quiet;
unsigned long patternStarted = 0;
unsigned long lastPing = 0;
bool motorOn = false;

void startPattern(Pattern next) {
  pattern = next;
  patternStarted = millis();
}

void updateMotor() {
  unsigned long elapsed = millis() - patternStarted;
  bool shouldRun = false;
  if (pattern == Pattern::Stop) {
    shouldRun = elapsed % 900 < 550;
  } else if (pattern != Pattern::Quiet) {
    byte pulses = static_cast<byte>(pattern);
    shouldRun = elapsed / 300 < pulses && elapsed % 300 < 150;
    if (elapsed >= 300UL * pulses) pattern = Pattern::Quiet;
  }
  if (shouldRun != motorOn) {
    motorOn = shouldRun;
    analogWrite(motorPwmPin, motorOn ? 180 : 0);
    Serial.println(motorOn ? F("MOTOR ON") : F("MOTOR OFF"));
  }
}

void updateStopSignal(bool wasStopped) {
  bool stopped = obstacle || routeFault;
  if (stopped == wasStopped) return;
  startPattern(stopped ? Pattern::Stop : Pattern::Quiet);
  Serial.println(stopped ? F("STOP") : F("WAIT FOR CHECKPOINT"));
}

void setObstacle(bool detected) {
  bool wasStopped = obstacle || routeFault;
  obstacle = detected;
  updateStopSignal(wasStopped);
}

void acceptCheckpoint(char id) {
  if (obstacle || routeFault || nextCheckpoint >= sizeof(checkpoints) - 1) return;
  if (nextCheckpoint > 0 && id == checkpoints[nextCheckpoint - 1]) return;
  if (id != checkpoints[nextCheckpoint]) {
    routeFault = true;
    updateStopSignal(false);
    Serial.println(F("UNEXPECTED CHECKPOINT; RESET AT START"));
    return;
  }
  Serial.println(instructions[nextCheckpoint]);
  startPattern(static_cast<Pattern>(nextCheckpoint + 1));
  nextCheckpoint++;
}

void readSerial() {
  while (Serial.available()) {
    char input = Serial.read();
    if (input >= 'A' && input <= 'C') {
      acceptCheckpoint(input);
    } else if (input == '!' && !useDistanceSensor) {
      setObstacle(true);
    } else if (input == '-' && !useDistanceSensor) {
      setObstacle(false);
    } else if (input == 'R') {
      nextCheckpoint = 0;
      routeFault = false;
      startPattern(obstacle ? Pattern::Stop : Pattern::Quiet);
      Serial.println(F("RESET; EXPECT A"));
    }
  }
}

void readDistance() {
  if (millis() - lastPing < 65) return;
  lastPing = millis();
  digitalWrite(triggerPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(triggerPin, LOW);
  unsigned long echoTime = pulseIn(echoPin, HIGH, 12000);
  if (echoTime == 0) return;  // No echo never clears a previous warning.
  unsigned long distanceCm = echoTime / 58;
  if (distanceCm <= stopDistanceCm) setObstacle(true);
  if (distanceCm >= clearDistanceCm) setObstacle(false);
}

void setup() {
  pinMode(motorPwmPin, OUTPUT);
  pinMode(motorDirectionPin, OUTPUT);
  digitalWrite(motorDirectionPin, LOW);
  if (useDistanceSensor) {
    pinMode(triggerPin, OUTPUT);
    pinMode(echoPin, INPUT);
  }
  Serial.begin(9600);
  Serial.println(F("READY; EXPECT A"));
}

void loop() {
  if (useDistanceSensor) readDistance();
  readSerial();
  updateMotor();
}

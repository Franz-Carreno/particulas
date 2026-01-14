import cv2
import mediapipe as mp
import pyautogui
import math

# --- Configuración Inicial ---
# Desactivar el failsafe de PyAutoGUI (evita que se pare si tocas una esquina)
pyautogui.FAILSAFE = False

# Inicializar la cámara (0 suele ser la webcam por defecto)
cap = cv2.VideoCapture(0)

# Configurar dimensiones de la cámara y la pantalla
ancho_camara, alto_camara = 640, 480
cap.set(3, ancho_camara)
cap.set(4, alto_camara)
ancho_pantalla, alto_pantalla = pyautogui.size() # Tamaño de tu monitor

# Inicializar el detector de manos de MediaPipe
mp_manos = mp.solutions.hands
manos = mp_manos.Hands(max_num_hands=1, min_detection_confidence=0.7)
mp_dibujo = mp.solutions.drawing_utils # Para dibujar los esqueletos

print("Sistema Iniciado. Usa el INDICE para moverte y junta INDICE+PULGAR para hacer clic.")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    # 1. Invertir la imagen (Efecto espejo) para que sea intuitivo
    frame = cv2.flip(frame, 1)
    
    # 2. Convertir color de BGR a RGB (MediaPipe usa RGB)
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # 3. Procesar la imagen buscando manos
    resultado = manos.process(frame_rgb)
    
    # Si detecta manos...
    if resultado.multi_hand_landmarks:
        for hand_landmarks in resultado.multi_hand_landmarks:
            # Dibujar los puntos de la mano en el video
            mp_dibujo.draw_landmarks(frame, hand_landmarks, mp_manos.HAND_CONNECTIONS)
            
            # Obtener coordenadas de los puntos clave
            # Punto 8: Punta del dedo índice
            # Punto 4: Punta del dedo pulgar
            
            # Coordenadas crudas (0 a 1)
            x_indice_raw = hand_landmarks.landmark[8].x
            y_indice_raw = hand_landmarks.landmark[8].y
            
            x_pulgar_raw = hand_landmarks.landmark[4].x
            y_pulgar_raw = hand_landmarks.landmark[4].y

            # Convertir a pixeles de la pantalla
            x_indice = int(x_indice_raw * ancho_pantalla)
            y_indice = int(y_indice_raw * alto_pantalla)
            
            x_pulgar = int(x_pulgar_raw * ancho_pantalla)
            y_pulgar = int(y_pulgar_raw * alto_pantalla)

            # --- Lógica de Movimiento ---
            # Movemos el mouse a la posición del dedo índice
            # Usamos un pequeño "suavizado" implícito al actualizar cada frame
            pyautogui.moveTo(x_indice, y_indice)

            # --- Lógica de Clic ---
            # Calcular distancia entre punta del índice y punta del pulgar
            # Fórmula de distancia euclidiana
            distancia = math.hypot(x_indice - x_pulgar, y_indice - y_pulgar)
            
            # Si están muy cerca (menos de 30 o 40 pixeles, depende de tu resolución)
            if distancia < 40:
                pyautogui.click()
                cv2.circle(frame, (x_indice, y_indice), 15, (0, 255, 0), cv2.FILLED) # Dibuja círculo verde al hacer click

    # Mostrar la ventana
    cv2.imshow("Mouse Virtual - Python", frame)

    # Salir con la tecla 'Esc'
    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()
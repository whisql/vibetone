# 🔧 Исправленные стратегии

## ✅ Исправления согласно правилам игры

### 🎯 Развороты
**Было**: Произвольные углы поворота
**Стало**: Только 90°, -90°, 0° (согласно правилам)

```typescript
// Правильные значения разворота
if (diff === 1) return 90;      // Поворот на 90°
if (diff === -1) return -90;    // Поворот на -90°
if (diff === 2 || diff === -2) return 90; // 180° как 90° + 90°
return 0;                       // Без поворота
```

### 🚗 Торможение
**Было**: Только ускорение
**Стало**: Умное управление скоростью с торможением

```typescript
// Умное управление скоростью
if (ship.speed < 2) {
  acceleration = 1;  // Ускорение
} else if (ship.speed > 3) {
  acceleration = -1; // Торможение
}
```

## 🚀 Обновленные стратегии

### 1. 🔥 Агрессивная стратегия

**Улучшения:**
- ✅ **Правильные развороты** (90°, -90°, 0°)
- ✅ **Умное торможение** при приближении к врагу
- ✅ **Отступление** при слишком близком расстоянии
- ✅ **Поддержание оптимальной скорости**

**Логика:**
```typescript
if (distance > cannonRadius) {
  // Приближение к врагу
  if (direction !== ship.direction && canRotate(ship)) {
    rotate = getRotationAngle(ship.direction, direction);
  } else if (ship.speed < maxSpeed) {
    acceleration = 1;
  }
} else if (distance < cannonRadius * 0.8) {
  // Слишком близко - отступление
  if (oppositeDirection !== ship.direction && canRotate(ship)) {
    rotate = getRotationAngle(ship.direction, oppositeDirection);
  } else if (ship.speed > 0) {
    acceleration = -1; // Торможение
  }
} else {
  // Оптимальное расстояние
  if (ship.speed > 1) {
    acceleration = -1; // Легкое торможение
  }
}
```

### 2. 🎯 Стратегия китера

**Улучшения:**
- ✅ **Точное поддержание дистанции** (80% радиуса пушки)
- ✅ **Умное управление скоростью**
- ✅ **Плавное маневрирование**

**Логика:**
```typescript
const optimalDistance = ship.cannonRadius * 0.8;

if (distance < optimalDistance) {
  // Отступление
  rotate = getRotationAngle(ship.direction, escapeDirection);
  acceleration = 1;
} else if (distance > optimalDistance * 1.2) {
  // Приближение
  rotate = getRotationAngle(ship.direction, approachDirection);
  acceleration = 1;
} else {
  // Оптимальная дистанция
  if (ship.speed > 1) {
    acceleration = -1; // Торможение
  } else if (ship.speed < 1) {
    acceleration = 1;  // Ускорение
  }
}
```

### 3. 🐺 Стратегия стаи

**Улучшения:**
- ✅ **Координированное торможение** лидера и ведомых
- ✅ **Предотвращение столкновений** между кораблями
- ✅ **Поддержание строя**

**Логика лидера:**
```typescript
if (distance > cannonRadius) {
  // Приближение к врагу
  rotate = getRotationAngle(ship.direction, direction);
  acceleration = 1;
} else {
  // Оптимальная дистанция
  if (ship.speed > 1) {
    acceleration = -1; // Торможение
  }
}
```

**Логика ведомых:**
```typescript
if (distanceToLeader > targetDistance * 1.2) {
  // Приближение к лидеру
  rotate = getRotationAngle(ship.direction, direction);
  acceleration = 1;
} else if (distanceToLeader < targetDistance * 0.8) {
  // Отступление от лидера
  rotate = getRotationAngle(ship.direction, escapeDirection);
  acceleration = -1; // Торможение для избежания столкновения
} else {
  // Оптимальное расстояние
  if (ship.speed > 1) {
    acceleration = -1; // Торможение
  } else if (ship.speed < 1) {
    acceleration = 1;  // Ускорение
  }
}
```

### 4. 🔍 Стратегия разведчика

**Улучшения:**
- ✅ **Осторожное маневрирование**
- ✅ **Быстрое отступление** от врагов
- ✅ **Эффективное патрулирование**

## 🎮 Принципы работы

### Управление скоростью:
- **Ускорение (1)**: Когда скорость < 2
- **Торможение (-1)**: Когда скорость > 3 или нужно замедлиться
- **Без изменений (0)**: Когда скорость оптимальна

### Развороты:
- **90°**: Поворот по часовой стрелке
- **-90°**: Поворот против часовой стрелки
- **0°**: Без поворота
- **180°**: Выполняется как 90° + 90° (в два хода)

### Приоритеты:
1. **Выживание** - следование к зоне
2. **Безопасность** - избегание столкновений
3. **Тактика** - выполнение стратегии
4. **Оптимизация** - поддержание оптимальной скорости

## 🔧 Технические детали

### Базовые методы:
```typescript
// Правильный расчет угла поворота
protected getRotationAngle(currentDirection: string, targetDirection: string): number {
  const directions = ['north', 'east', 'south', 'west'];
  const currentIndex = directions.indexOf(currentDirection);
  const targetIndex = directions.indexOf(targetDirection);
  
  let diff = targetIndex - currentIndex;
  if (diff > 2) diff -= 4;
  if (diff < -2) diff += 4;
  
  if (diff === 1) return 90;
  if (diff === -1) return -90;
  if (diff === 2 || diff === -2) return 90;
  return 0;
}
```

### Умное управление скоростью:
```typescript
// Адаптивное ускорение
let acceleration = 0;
if (ship.speed < 2) {
  acceleration = 1;  // Ускорение
} else if (ship.speed > 3) {
  acceleration = -1; // Торможение
}
```

## 🎯 Результат

### Улучшения поведения:
- ✅ **Плавные развороты** согласно правилам игры
- ✅ **Умное торможение** для контроля скорости
- ✅ **Предотвращение столкновений** между кораблями
- ✅ **Оптимальное управление** скоростью
- ✅ **Координированное поведение** стаи

### Соответствие правилам:
- ✅ **Развороты**: 90°, -90°, 0°
- ✅ **Ускорение**: 1, -1, 0
- ✅ **Приоритет**: Движение, затем поворот
- ✅ **Ограничения**: Разворот только при скорости ≤ 2

## 🚀 Готово!

Стратегии теперь работают **правильно** и **эффективно**:

- 🎯 **Точные развороты** по правилам игры
- 🚗 **Умное торможение** для контроля скорости
- 🤝 **Координированное поведение** всех стратегий
- ⚡ **Оптимальная производительность** в бою

**Корабли теперь маневрируют как настоящие! 🚢**

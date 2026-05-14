'use client'

import { useEffect, useRef } from 'react'

type Obstacle = {
  x: number
  y: number
  width: number
  height: number
  passed?: boolean
  type: 'curse' | 'spike'
}

type Particle = {
  x: number
  y: number
  radius: number
  velocityX: number
  velocityY: number
  alpha: number
  color: string
}

export default function JujutsuRunner() {
  const canvasRef =
    useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const gameCanvas = canvas

    const ctx =
      gameCanvas.getContext(
        '2d',
      ) as CanvasRenderingContext2D

    // =====================================
    // CANVAS
    // =====================================

    function resizeCanvas() {
      gameCanvas.width =
        window.innerWidth

      gameCanvas.height =
        window.innerHeight
    }

    resizeCanvas()

    window.addEventListener(
      'resize',
      resizeCanvas,
    )

    // =====================================
    // CONFIG
    // =====================================

    const gravity = 0.75

    let score = 0
    let bestScore = 0
    let gameSpeed = 7

    let gameStarted = false
    let gameOver = false

    let animationId = 0
    let backgroundOffset = 0
    let obstacleTimer = 0
    let screenShake = 0

    // =====================================
    // PLAYER IMAGE
    // =====================================

    const playerImage = new Image()

    // coloque sua png aqui:
    // /public/player.png
    playerImage.src = '/player.png'

    // =====================================
    // GROUND
    // =====================================

    const ground = {
      height: 130,

      get y() {
        return (
          gameCanvas.height -
          this.height
        )
      },
    }

    // =====================================
    // PLAYER
    // =====================================

    const player = {
      x: 180,
      y: 0,
      width: 95,
      height: 110,
      velocityY: 0,
      jumping: false,
      energy: 100,
      dashCooldown: 0,
    }

    player.y =
      ground.y - player.height

    // =====================================
    // OBSTACLES
    // =====================================

    const obstacles: Obstacle[] = []

    function spawnObstacle() {
      const random =
        Math.random()

      const isSpike =
        random > 0.7

      const height = isSpike
        ? 50
        : 70 + Math.random() * 60

      obstacles.push({
        x: gameCanvas.width + 200,
        y: ground.y - height,
        width: isSpike ? 90 : 70,
        height,
        passed: false,
        type: isSpike
          ? 'spike'
          : 'curse',
      })
    }

    // =====================================
    // PARTICLES
    // =====================================

    const particles: Particle[] = []

    function createParticles(
      amount: number,
      color: string,
    ) {
      for (
        let i = 0;
        i < amount;
        i++
      ) {
        particles.push({
          x:
            player.x +
            player.width / 2,

          y:
            player.y +
            player.height / 2,

          radius:
            Math.random() * 6 + 2,

          velocityX:
            (Math.random() - 0.5) *
            12,

          velocityY:
            (Math.random() - 0.5) *
            12,

          alpha: 1,
          color,
        })
      }
    }

    function updateParticles() {
      for (
        let i =
          particles.length - 1;
        i >= 0;
        i--
      ) {
        const p = particles[i]

        p.x += p.velocityX
        p.y += p.velocityY

        p.alpha -= 0.02

        if (p.alpha <= 0) {
          particles.splice(i, 1)
        }
      }
    }

    function drawParticles() {
      particles.forEach((p) => {
        ctx.beginPath()

        ctx.fillStyle = `rgba(${p.color},${p.alpha})`

        ctx.arc(
          p.x,
          p.y,
          p.radius,
          0,
          Math.PI * 2,
        )

        ctx.fill()
      })
    }

    // =====================================
    // BACKGROUND
    // =====================================

    function drawMoon() {
      ctx.beginPath()

      ctx.fillStyle =
        'rgba(255,255,255,0.9)'

      ctx.arc(
        gameCanvas.width - 200,
        140,
        70,
        0,
        Math.PI * 2,
      )

      ctx.fill()

      ctx.beginPath()

      ctx.fillStyle = '#050816'

      ctx.arc(
        gameCanvas.width - 170,
        120,
        70,
        0,
        Math.PI * 2,
      )

      ctx.fill()
    }

    function drawBackground() {
      const gradient =
        ctx.createLinearGradient(
          0,
          0,
          0,
          gameCanvas.height,
        )

      gradient.addColorStop(
        0,
        '#020617',
      )

      gradient.addColorStop(
        1,
        '#111827',
      )

      ctx.fillStyle = gradient

      ctx.fillRect(
        0,
        0,
        gameCanvas.width,
        gameCanvas.height,
      )

      drawMoon()

      // estrelas
      for (
        let i = 0;
        i < 80;
        i++
      ) {
        ctx.fillStyle =
          'rgba(255,255,255,0.6)'

        ctx.fillRect(
          (i * 170) %
            gameCanvas.width,
          (i * 97) %
            gameCanvas.height,
          2,
          2,
        )
      }

      // prédios
      backgroundOffset -=
        gameSpeed * 0.4

      if (
        backgroundOffset < -400
      ) {
        backgroundOffset = 0
      }

      for (
        let i = -1;
        i < 10;
        i++
      ) {
        const x =
          i * 400 +
          backgroundOffset

        const buildingHeight =
          200 +
          ((i * 83) % 220)

        ctx.fillStyle = '#0f172a'

        ctx.fillRect(
          x,
          ground.y -
            buildingHeight,
          240,
          buildingHeight,
        )

        // janelas
        for (
          let wy = 0;
          wy < buildingHeight;
          wy += 35
        ) {
          for (
            let wx = 0;
            wx < 240;
            wx += 35
          ) {
            ctx.fillStyle =
              Math.random() > 0.75
                ? '#38bdf8'
                : '#1e293b'

            ctx.fillRect(
              x + wx + 8,
              ground.y -
                buildingHeight +
                wy +
                8,
              12,
              16,
            )
          }
        }
      }

      // chão
      ctx.fillStyle = '#0b1120'

      ctx.fillRect(
        0,
        ground.y,
        gameCanvas.width,
        ground.height,
      )

      // neon
      ctx.strokeStyle =
        'rgba(0,255,255,0.25)'

      ctx.lineWidth = 2

      for (
        let i = 0;
        i < gameCanvas.width;
        i += 70
      ) {
        ctx.beginPath()

        ctx.moveTo(i, ground.y)

        ctx.lineTo(
          i + 35,
          ground.y +
            ground.height,
        )

        ctx.stroke()
      }
    }

    // =====================================
    // PLAYER
    // =====================================

    function updatePlayer() {
      player.velocityY += gravity

      player.y += player.velocityY

      if (
        player.y + player.height >=
        ground.y
      ) {
        player.y =
          ground.y - player.height

        player.velocityY = 0
        player.jumping = false
      }

      if (
        player.dashCooldown > 0
      ) {
        player.dashCooldown--
      }
    }

    function drawPlayerAura() {
      ctx.beginPath()

      const gradient =
        ctx.createRadialGradient(
          player.x +
            player.width / 2,
          player.y +
            player.height / 2,
          20,
          player.x +
            player.width / 2,
          player.y +
            player.height / 2,
          90,
        )

      gradient.addColorStop(
        0,
        'rgba(0,255,255,0.4)',
      )

      gradient.addColorStop(
        1,
        'rgba(0,255,255,0)',
      )

      ctx.fillStyle = gradient

      ctx.arc(
        player.x +
          player.width / 2,
        player.y +
          player.height / 2,
        90,
        0,
        Math.PI * 2,
      )

      ctx.fill()
    }

    function drawPlayer() {
      drawPlayerAura()

      if (
        playerImage.complete &&
        playerImage.naturalWidth > 0
      ) {
        ctx.drawImage(
          playerImage,
          player.x,
          player.y,
          player.width,
          player.height,
        )
      } else {
        // fallback
        ctx.fillStyle = '#0ea5e9'

        ctx.fillRect(
          player.x,
          player.y,
          player.width,
          player.height,
        )

        ctx.fillStyle = '#fff'

        ctx.fillRect(
          player.x + 15,
          player.y + 25,
          18,
          10,
        )

        ctx.fillRect(
          player.x + 55,
          player.y + 25,
          18,
          10,
        )
      }
    }

    // =====================================
    // OBSTACLES
    // =====================================

    function updateObstacles() {
      obstacles.forEach(
        (obstacle) => {
          obstacle.x -= gameSpeed

          const hitbox = 18

          const hit =
            player.x + hitbox <
              obstacle.x +
                obstacle.width &&
            player.x +
              player.width -
              hitbox >
              obstacle.x &&
            player.y + hitbox <
              obstacle.y +
                obstacle.height &&
            player.y +
              player.height -
              hitbox >
              obstacle.y

          if (hit) {
            screenShake = 15
            createParticles(
              30,
              '255,0,0',
            )

            gameOver = true
          }

          if (
            !obstacle.passed &&
            obstacle.x +
              obstacle.width <
              player.x
          ) {
            obstacle.passed = true

            score += 10

            createParticles(
              8,
              '0,255,255',
            )

            if (
              score > bestScore
            ) {
              bestScore = score
            }

            // dificuldade progressiva
            if (
              score % 100 === 0
            ) {
              gameSpeed += 0.7
            }
          }
        },
      )

      for (
        let i =
          obstacles.length - 1;
        i >= 0;
        i--
      ) {
        if (
          obstacles[i].x < -300
        ) {
          obstacles.splice(i, 1)
        }
      }
    }

    function drawObstacles() {
      obstacles.forEach(
        (obstacle) => {
          if (
            obstacle.type ===
            'curse'
          ) {
            ctx.fillStyle =
              'rgba(255,0,0,0.2)'

            ctx.beginPath()

            ctx.arc(
              obstacle.x +
                obstacle.width / 2,
              obstacle.y +
                obstacle.height / 2,
              obstacle.width,
              0,
              Math.PI * 2,
            )

            ctx.fill()

            ctx.fillStyle =
              '#7f1d1d'

            ctx.fillRect(
              obstacle.x,
              obstacle.y,
              obstacle.width,
              obstacle.height,
            )

            ctx.fillStyle =
              '#ff0000'

            ctx.fillRect(
              obstacle.x + 12,
              obstacle.y + 15,
              12,
              12,
            )

            ctx.fillRect(
              obstacle.x + 45,
              obstacle.y + 15,
              12,
              12,
            )
          } else {
            // spike
            ctx.fillStyle =
              '#94a3b8'

            for (
              let i = 0;
              i < 4;
              i++
            ) {
              ctx.beginPath()

              ctx.moveTo(
                obstacle.x +
                  i * 22,
                obstacle.y +
                  obstacle.height,
              )

              ctx.lineTo(
                obstacle.x +
                  i * 22 +
                  11,
                obstacle.y,
              )

              ctx.lineTo(
                obstacle.x +
                  i * 22 +
                  22,
                obstacle.y +
                  obstacle.height,
              )

              ctx.fill()
            }
          }
        },
      )
    }

    // =====================================
    // UI
    // =====================================

    function drawEnergyBar() {
      ctx.fillStyle =
        'rgba(255,255,255,0.2)'

      ctx.fillRect(
        40,
        160,
        250,
        22,
      )

      ctx.fillStyle = '#06b6d4'

      ctx.fillRect(
        40,
        160,
        player.energy * 2.5,
        22,
      )
    }

    function drawUI() {
      ctx.fillStyle = '#fff'

      ctx.font =
        'bold 40px Arial'

      ctx.fillText(
        `Score: ${score}`,
        40,
        60,
      )

      ctx.font =
        'bold 24px Arial'

      ctx.fillText(
        `Best: ${bestScore}`,
        40,
        100,
      )

      ctx.fillText(
        `Speed: ${gameSpeed.toFixed(
          1,
        )}`,
        40,
        135,
      )

      drawEnergyBar()
    }

    function drawMenu() {
      ctx.fillStyle =
        'rgba(0,0,0,0.75)'

      ctx.fillRect(
        0,
        0,
        gameCanvas.width,
        gameCanvas.height,
      )

      ctx.textAlign = 'center'

      ctx.fillStyle = '#38bdf8'

      ctx.font =
        'bold 82px Arial'

      ctx.fillText(
        'JUJUTSU RUNNER',
        gameCanvas.width / 2,
        gameCanvas.height / 2 -
          80,
      )

      ctx.fillStyle = '#fff'

      ctx.font =
        'bold 30px Arial'

      ctx.fillText(
        'SPACE para começar',
        gameCanvas.width / 2,
        gameCanvas.height / 2,
      )

      ctx.font =
        '22px Arial'

      ctx.fillText(
        'Desvie das maldições e sobreviva',
        gameCanvas.width / 2,
        gameCanvas.height / 2 +
          60,
      )

      ctx.textAlign = 'left'
    }

    function drawGameOver() {
      ctx.fillStyle =
        'rgba(0,0,0,0.8)'

      ctx.fillRect(
        0,
        0,
        gameCanvas.width,
        gameCanvas.height,
      )

      ctx.textAlign = 'center'

      ctx.fillStyle = '#ef4444'

      ctx.font =
        'bold 90px Arial'

      ctx.fillText(
        'GAME OVER',
        gameCanvas.width / 2,
        gameCanvas.height / 2 -
          50,
      )

      ctx.fillStyle = '#fff'

      ctx.font =
        'bold 34px Arial'

      ctx.fillText(
        `Score: ${score}`,
        gameCanvas.width / 2,
        gameCanvas.height / 2 +
          20,
      )

      ctx.fillText(
        'SPACE para reiniciar',
        gameCanvas.width / 2,
        gameCanvas.height / 2 +
          90,
      )

      ctx.textAlign = 'left'
    }

    // =====================================
    // RESET
    // =====================================

    function resetGame() {
      obstacles.length = 0
      particles.length = 0

      score = 0
      gameSpeed = 7

      player.y =
        ground.y - player.height

      player.velocityY = 0
      player.jumping = false

      gameOver = false
      gameStarted = true
    }

    // =====================================
    // LOOP
    // =====================================

    function gameLoop() {
      ctx.save()

      if (screenShake > 0) {
        ctx.translate(
          Math.random() *
            screenShake -
            screenShake / 2,
          Math.random() *
            screenShake -
            screenShake / 2,
        )

        screenShake *= 0.9
      }

      ctx.clearRect(
        0,
        0,
        gameCanvas.width,
        gameCanvas.height,
      )

      drawBackground()

      if (
        gameStarted &&
        !gameOver
      ) {
        obstacleTimer++

        if (
          obstacleTimer >
          95 - gameSpeed * 3
        ) {
          spawnObstacle()

          obstacleTimer =
            Math.random() * 30
        }

        updatePlayer()
        updateObstacles()
        updateParticles()
      }

      drawParticles()
      drawObstacles()
      drawPlayer()
      drawUI()

      if (!gameStarted) {
        drawMenu()
      }

      if (gameOver) {
        drawGameOver()
      }

      ctx.restore()

      animationId =
        requestAnimationFrame(
          gameLoop,
        )
    }

    // =====================================
    // INPUT
    // =====================================

    function jump() {
      if (
        !player.jumping &&
        !gameOver &&
        gameStarted
      ) {
        // MAIS FÁCIL DE PULAR
        player.velocityY = -18

        player.jumping = true

        createParticles(
          18,
          '0,255,255',
        )
      }
    }

    function handleKeyDown(
      e: KeyboardEvent,
    ) {
      if (
        e.code === 'Space' &&
        !gameStarted
      ) {
        gameStarted = true
        return
      }

      if (
        e.code === 'Space' &&
        gameOver
      ) {
        resetGame()
        return
      }

      if (
        e.code === 'Space' ||
        e.code === 'ArrowUp' ||
        e.key.toLowerCase() ===
          'w'
      ) {
        jump()
      }
    }

    function handleTouch() {
      if (!gameStarted) {
        gameStarted = true
        return
      }

      if (gameOver) {
        resetGame()
        return
      }

      jump()
    }

    // =====================================
    // EVENTS
    // =====================================

    window.addEventListener(
      'keydown',
      handleKeyDown,
    )

    window.addEventListener(
      'touchstart',
      handleTouch,
    )

    // =====================================
    // START
    // =====================================

    gameLoop()

    // =====================================
    // CLEANUP
    // =====================================

    return () => {
      cancelAnimationFrame(
        animationId,
      )

      window.removeEventListener(
        'keydown',
        handleKeyDown,
      )

      window.removeEventListener(
        'touchstart',
        handleTouch,
      )

      window.removeEventListener(
        'resize',
        resizeCanvas,
      )
    }
  }, [])

  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  )
}
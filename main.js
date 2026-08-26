import Phaser from "phaser";

const config = {
  type: Phaser.AUTO,
  width: 1000,
  height: 600,

  scene: {
    preload() {
      this.load.image("background", "/assets/background.png");
      this.load.image("soldier1", "/assets/병사 애니메이션1.png");
      this.load.image("soldier2", "/assets/병사 애니메이션2.png");
      this.load.image("bullet", "/assets/총알 에셋.png");
      this.load.image("mine", "/assets/지뢰 에셋.png");
    },

    create() {
      // 배경 2장
      this.background1 = this.add
        .image(500, 300, "background")
        .setDisplaySize(1000, 600);

      this.background2 = this.add
        .image(1500, 300, "background")
        .setDisplaySize(1000, 600);

      // 병사
      this.soldier = this.add
        .sprite(300, 450, "soldier1")
        .setDisplaySize(250, 167);

      // 달리기 애니메이션
      if (!this.anims.exists("run")) {
        this.anims.create({
          key: "run",
          frames: [{ key: "soldier1" }, { key: "soldier2" }],
          frameRate: 6,
          repeat: -1,
        });
      }

      this.soldier.play("run");

      // 키보드
      this.cursors = this.input.keyboard.createCursorKeys();

      // 점프 관련 변수
      this.isJumping = false;
      this.velocityY = 0;

      // 바닥 위치
      this.groundY = 450;
      // 병사 히트박스
      this.hitboxWidth = 120;
      this.hitboxHeight = 120;

      // 숙이기 관련
      this.isCrouching = false;
      // 장애물
      this.obstacle = null;
      this.topObstacle = null;

      // 다음 장애물이 나올 시간
      this.obstacleTimer = 0;
      this.nextObstacleTime = 100;

      // 게임오버 관련
      this.isGameOver = false;

      this.gameOverText = this.add
        .text(500, 250, "GAME OVER", {
          fontSize: "64px",
          color: "#ffffff",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      // 점수 표시
      this.scoreText = this.add.text(30, 30, "SCORE: 0", {
        fontSize: "32px",
        color: "#ffffff",
        fontStyle: "bold",
      });

      this.gameOverText.setVisible(false);

      // 점수
      this.score = 0;
      this.scoreTimer = 0;

      this.restartKey = this.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.SPACE,
      );

      // 난이도
      this.obstacleSpeed = 5;
    },

    update() {
      if (this.isGameOver) {
        if (Phaser.Input.Keyboard.JustDown(this.restartKey)) {
          this.scene.restart();
        }

        return;
      }

      // =====================
      // 점수
      // =====================

      this.scoreTimer += 1;

      if (this.scoreTimer >= 10) {
        this.score += 1;
        this.scoreTimer = 0;

        this.scoreText.setText("SCORE: " + this.score);

        // 난이도 상승
        this.obstacleSpeed = 5 + Math.floor(this.score / 100);
      }

      const speed = 2;

      // =====================
      // 배경 무한 스크롤
      // =====================

      this.background1.x -= speed;
      this.background2.x -= speed;

      if (this.background1.x <= -500) {
        this.background1.x = this.background2.x + 1000;
      }

      if (this.background2.x <= -500) {
        this.background2.x = this.background1.x + 1000;
      }

      // =====================
      // 점프
      // =====================

      if (this.cursors.up.isDown && !this.isJumping) {
        this.velocityY = -12;
        this.isJumping = true;
      }

      // 중력
      if (this.isJumping) {
        this.velocityY += 0.5;
        this.soldier.y += this.velocityY;

        // 바닥에 착지
        if (this.soldier.y >= this.groundY) {
          this.soldier.y = this.groundY;
          this.velocityY = 0;
          this.isJumping = false;
        }
      }
      // =====================
      // 숙이기
      // =====================

      if (this.cursors.down.isDown && !this.isJumping) {
        this.isCrouching = true;

        this.soldier.setDisplaySize(250, 100);
        this.soldier.y = 483;

        // 숙이면 히트박스도 낮아짐
        this.hitboxHeight = 60;
      } else {
        this.isCrouching = false;

        this.soldier.setDisplaySize(250, 167);
        this.soldier.y = this.isJumping ? this.soldier.y : this.groundY;

        // 다시 일어나면 히트박스 원상복구
        this.hitboxHeight = 120;
      }
      // =====================
      // 장애물 랜덤 생성
      // =====================

      this.obstacleTimer += 1;

      if (
        this.obstacleTimer >= this.nextObstacleTime &&
        this.obstacle === null &&
        this.topObstacle === null
      ) {
        const type = Phaser.Math.Between(0, 2);

        if (type === 0) {
          // 지뢰
          this.obstacle = this.add
            .image(1050, 520, "mine")
            .setDisplaySize(60, 50);
        } else if (type === 1) {
          // 위쪽 총알
          this.topObstacle = this.add
            .image(1050, 390, "bullet")
            .setDisplaySize(80, 30);
        }

        this.obstacleTimer = 0;

        // 다음 장애물이 나오는 시간
        const minGap = Math.max(80, 120 - Math.floor(this.score / 100) * 5);

        const maxGap = Math.max(140, 220 - Math.floor(this.score / 100) * 5);

        this.nextObstacleTime = Phaser.Math.Between(minGap, maxGap);
      }

      // 아래 장애물 이동
      if (this.obstacle !== null) {
        this.obstacle.x -= this.obstacleSpeed;

        if (this.obstacle.x < -50) {
          this.obstacle.destroy();
          this.obstacle = null;
        }
      }

      // 위쪽 장애물 이동
      if (this.topObstacle !== null) {
        this.topObstacle.x -= this.obstacleSpeed;

        if (this.topObstacle.x < -100) {
          this.topObstacle.destroy();
          this.topObstacle = null;
        }
      }

      // =====================
      // 충돌
      // =====================

      // 병사 히트박스
      const soldierLeft = this.soldier.x - this.hitboxWidth / 2;
      const soldierRight = this.soldier.x + this.hitboxWidth / 2;
      const soldierTop = this.soldier.y - this.hitboxHeight / 2;
      const soldierBottom = this.soldier.y + this.hitboxHeight / 2;

      if (this.obstacle !== null) {
        const obstacleLeft = this.obstacle.x - this.obstacle.displayWidth / 2;
        const obstacleRight = this.obstacle.x + this.obstacle.displayWidth / 2;
        const obstacleTop = this.obstacle.y - this.obstacle.displayHeight / 2;
        const obstacleBottom =
          this.obstacle.y + this.obstacle.displayHeight / 2;

        if (
          soldierRight > obstacleLeft &&
          soldierLeft < obstacleRight &&
          soldierBottom > obstacleTop &&
          soldierTop < obstacleBottom
        ) {
          console.log("충돌!");

          this.soldier.setTint(0xff0000);
          this.isGameOver = true;
          this.gameOverText.setVisible(true);
        }
      }

      // =====================
      // 위쪽 장애물 충돌
      // =====================
      if (this.topObstacle !== null) {
        const topObstacleLeft =
          this.topObstacle.x - this.topObstacle.displayWidth / 2;

        const topObstacleRight =
          this.topObstacle.x + this.topObstacle.displayWidth / 2;

        const topObstacleTop =
          this.topObstacle.y - this.topObstacle.displayHeight / 2;

        const topObstacleBottom =
          this.topObstacle.y + this.topObstacle.displayHeight / 2;

        if (
          soldierRight > topObstacleLeft &&
          soldierLeft < topObstacleRight &&
          soldierBottom > topObstacleTop &&
          soldierTop < topObstacleBottom
        ) {
          console.log("위쪽 장애물 충돌!");

          this.soldier.setTint(0xff0000);

          this.isGameOver = true;
          this.gameOverText.setVisible(true);
        }
      }
    },
  },
};

new Phaser.Game(config);

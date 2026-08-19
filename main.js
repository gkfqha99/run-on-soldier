import Phaser from 'phaser';

const config = {
    type: Phaser.AUTO,
    width: 1000,
    height: 600,

    scene: {
        preload() {
            this.load.image('background', '/assets/background.png');
            this.load.image('soldier', '/assets/soldier.png');
        },

        create() {
            // 배경 2장
            this.background1 = this.add.image(500, 300, 'background')
                .setDisplaySize(1000, 600);

            this.background2 = this.add.image(1500, 300, 'background')
                .setDisplaySize(1000, 600);

            // 병사
            this.soldier = this.add.image(300, 450, 'soldier')
                .setDisplaySize(250, 167);

            // 키보드
            this.cursors = this.input.keyboard.createCursorKeys();

            // 점프 관련 변수
            this.isJumping = false;
            this.velocityY = 0;

            // 바닥 위치
            this.groundY = 450;
            // 숙이기 관련
            this.isCrouching = false;
        },

        update() {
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
} else {
    this.isCrouching = false;

    this.soldier.setDisplaySize(250, 167);
    this.soldier.y = this.isJumping ? this.soldier.y : this.groundY;
}
        }
    }
};

new Phaser.Game(config);
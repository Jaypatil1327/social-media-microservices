const amqplib = require("amqplib");
const logger = require("./logger");

let connection = null;
let channel = null;
const EXCHANGE_NAME = "cloudauthupload";

async function connectionMQ() {
  try {
    connection = await amqplib.connect(process.env.RABBIT_URL);
    channel = await connection.createChannel();
    // adding queue idempotent
    channel.assertExchange(EXCHANGE_NAME, "topic", {
      durable: false,
    });
    logger.warn("connected to rabbitMQ successfully");

    return channel;
  } catch (error) {
    logger.error("rabbit mq error");
  }
}

async function publicEvent(routingKey, value) {
  try {
    if (!channel) {
      await connectionMQ();
    }
    const payload = JSON.stringify(value);
    await channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(payload));
    logger.warn("event publish successfully");
  } catch (error) {
    logger.error(error.message);
    throw error;
  }
}

async function searchEvent(routingKey, value) {
  try {
    if (!channel) {
      await connectionMQ();
    }

    const payload = JSON.stringify(value);
    await channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(payload));
    logger.warn("send to search successfully");
  } catch (e) {
    logger.error(error.message);
    throw error;
  }
}

module.exports = { connectionMQ, publicEvent, searchEvent };
